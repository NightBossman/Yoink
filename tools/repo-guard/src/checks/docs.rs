//! Kontrole dokumentacji: ST-11 (rozmiar STATUS), ST-19 (INDEKS zgodny z plikami w obie strony), ST-20 (odwołania
//! HAK i WAR mają wpisy), ST-24 (niewypełnione pola szablonów) i ST-25 (budżet lektury na początku sesji).
use super::{Context, Violation};
use crate::text::{is_word_byte, kilobytes, line_of};
use std::collections::HashSet;

pub const STATUS: &str = "docs/STATUS.md";
const INDEX: &str = "docs/INDEKS.md";
const STATUS_LINES: usize = 60;
const STATUS_CHARS: usize = 200;
const KIB: u64 = 1024;

pub fn check(ctx: &Context, out: &mut Vec<Violation>) {
    status(ctx, out);
    index(ctx, out);
    references(ctx, out);
    templates(ctx, out);
    budget(ctx, out);
}

/// Usuwa z linii komentarze HTML; zwraca resztę i to, czy w linii był komentarz (także zaczęty wcześniej).
fn strip_html_comments(line: &str, inside: &mut bool) -> (String, bool) {
    let mut rest = String::new();
    let mut had = *inside;
    let mut s = line;
    loop {
        if *inside {
            match s.find("-->") {
                Some(p) => {
                    s = &s[p + 3..];
                    *inside = false;
                }
                None => return (rest, true),
            }
        }
        match s.find("<!--") {
            Some(p) => {
                rest.push_str(&s[..p]);
                s = &s[p + 4..];
                *inside = true;
                had = true;
            }
            None => {
                rest.push_str(s);
                return (rest, had);
            }
        }
    }
}

fn status(ctx: &Context, out: &mut Vec<Violation>) {
    let Some(text) = ctx.repo.text(STATUS) else { return };
    let mut counted = 0;
    let mut inside = false;
    for (n, line) in text.lines().enumerate() {
        let chars = line.chars().count();
        if chars > STATUS_CHARS {
            let message = format!("linia ma {chars} znaków (limit {STATUS_CHARS})");
            out.push(Violation::new("ST-11", STATUS, Some(n + 1), message));
        }
        let (rest, had_comment) = strip_html_comments(line, &mut inside);
        if !(had_comment && rest.trim().is_empty()) {
            counted += 1;
        }
    }
    if counted > STATUS_LINES {
        let message = format!("liczba linii bez komentarzy HTML: {counted} (limit {STATUS_LINES})");
        out.push(Violation::new("ST-11", STATUS, None, message));
    }
}

/// Fragmenty w odwrotnych apostrofach z numerem linii, z pominięciem bloków kodu.
fn backticked(text: &str) -> Vec<(usize, &str)> {
    let mut result = Vec::new();
    let mut fenced = false;
    for (n, line) in text.lines().enumerate() {
        if line.trim_start().starts_with("```") {
            fenced = !fenced;
            continue;
        }
        if !fenced {
            result.extend(line.split('`').skip(1).step_by(2).map(|token| (n + 1, token)));
        }
    }
    result
}

/// Nazwa wzorcowa w rodzaju `PETLA-N.md`, a nie prawdziwy plik.
fn is_placeholder(token: &str) -> bool {
    token.split(['-', '.', '/']).any(|part| !part.is_empty() && part.bytes().all(|b| b == b'N'))
}

fn resolve(token: &str) -> String {
    match token.strip_prefix("../") {
        Some(root) => root.to_string(),
        None => format!("docs/{token}"),
    }
}

fn index(ctx: &Context, out: &mut Vec<Violation>) {
    let Some(text) = ctx.repo.text(INDEX) else { return };
    let mut files = HashSet::new();
    let mut folders = HashSet::new();
    for (line, token) in backticked(text) {
        let path_like = !token.is_empty() && token.bytes().all(|b| b.is_ascii_alphanumeric() || b"_./-".contains(&b));
        if !path_like {
            continue;
        }
        if token.ends_with('/') {
            folders.insert(resolve(token));
        } else if token.ends_with(".md") && token != ".md" && !is_placeholder(token) {
            let path = resolve(token);
            if ctx.repo.get(&path).is_none() {
                out.push(Violation::new("ST-19", INDEX, Some(line), format!("wymieniony plik {path} nie istnieje")));
            }
            files.insert(path);
        }
    }
    for entry in &ctx.repo.entries {
        let path = entry.path.as_str();
        let documented = path.starts_with("docs/")
            && path.ends_with(".md")
            && !path.starts_with("docs/raporty/")
            && !path.starts_with("docs/szablony/");
        let in_folder = path.match_indices('/').any(|(i, _)| folders.contains(&path[..=i]));
        if documented && !files.contains(path) && !in_folder {
            out.push(Violation::new("ST-19", path, None, "plik nie jest opisany w docs/INDEKS.md"));
        }
    }
}

fn headings(text: Option<&str>, prefix: &str) -> HashSet<String> {
    let Some(text) = text else { return HashSet::new() };
    text.lines()
        .filter_map(|line| line.strip_prefix("## "))
        .filter(|rest| {
            rest.starts_with(prefix) && rest.len() >= 7 && rest.as_bytes()[4..7].iter().all(u8::is_ascii_digit)
        })
        .map(|rest| rest[..7].to_string())
        .collect()
}

/// Odwołania `HAK-NNN` i `WAR-NNN`: pozycja i identyfikator.
fn find_refs(text: &str) -> Vec<(usize, &str)> {
    let b = text.as_bytes();
    let mut result = Vec::new();
    for prefix in ["HAK-", "WAR-"] {
        for (i, _) in text.match_indices(prefix) {
            let digits = b.get(i + 4..i + 7).is_some_and(|d| d.iter().all(u8::is_ascii_digit));
            let before = i == 0 || !b[i - 1].is_ascii_alphanumeric();
            let after = b.get(i + 7).is_none_or(|c| !c.is_ascii_digit());
            if digits && before && after {
                result.push((i, &text[i..i + 7]));
            }
        }
    }
    result.sort();
    result
}

fn references(ctx: &Context, out: &mut Vec<Violation>) {
    let hooks = headings(ctx.repo.text("docs/HACZYKI.md"), "HAK-");
    let workshop = headings(ctx.repo.text("docs/WARSZTAT.md"), "WAR-");
    for entry in &ctx.repo.entries {
        let Some(text) = entry.text() else { continue };
        for (offset, id) in find_refs(text) {
            let (known, file) = if id.starts_with("HAK") { (&hooks, "HACZYKI") } else { (&workshop, "WARSZTAT") };
            if !known.contains(id) {
                let message = format!("{id} nie ma wpisu w docs/{file}.md");
                out.push(Violation::new("ST-20", &entry.path, Some(line_of(text, offset)), message));
            }
        }
    }
}

fn templates(ctx: &Context, out: &mut Vec<Violation>) {
    for entry in &ctx.repo.entries {
        let in_scope = entry.path.starts_with("docs/") || !entry.path.contains('/');
        let Some(text) = entry.text().filter(|_| in_scope) else { continue };
        let b = text.as_bytes();
        for (i, _) in text.match_indices("{{") {
            let name_len =
                b[i + 2..].iter().take_while(|&&c| c.is_ascii_uppercase() || c.is_ascii_digit() || c == b'_').count();
            let starts_with_letter = b.get(i + 2).is_some_and(u8::is_ascii_uppercase);
            if starts_with_letter && b[i + 2 + name_len..].starts_with(b"}}") {
                let field = &text[i..i + name_len + 4];
                let message = format!("niewypełnione pole szablonu {field}");
                out.push(Violation::new("ST-24", &entry.path, Some(line_of(text, i)), message));
            }
        }
    }
}

/// Bieżąca kategoria z linii `**Kategoria:** PNN-KYY …` w STATUS, np. `P01-K01`.
pub fn current_category(status: &str) -> Option<&str> {
    let line = status.lines().find(|l| l.contains("**Kategoria:**"))?;
    let b = line.as_bytes();
    (0..b.len().saturating_sub(6)).find_map(|i| {
        let ok = b[i] == b'P' && b[i + 1..i + 3].iter().all(u8::is_ascii_digit) && &b[i + 3..i + 5] == b"-K";
        let ok = ok && b[i + 5..i + 7].iter().all(u8::is_ascii_digit) && b.get(i + 7).is_none_or(|&c| !is_word_byte(c));
        ok.then(|| &line[i..i + 7])
    })
}

fn is_category_file(path: &str) -> bool {
    let b = path.as_bytes();
    path.starts_with("docs/P")
        && path.ends_with(".md")
        && b.len() > 14
        && b[6..8].iter().all(u8::is_ascii_digit)
        && &b[8..10] == b"/K"
        && b[10..12].iter().all(u8::is_ascii_digit)
        && b[12] == b'-'
        && !path[13..].contains('/')
}

fn budget(ctx: &Context, out: &mut Vec<Violation>) {
    let mut limit = |path: &str, kib: u64| {
        let size = ctx.repo.get(path).map_or(0, |e| e.size);
        if size > kib * KIB {
            let message = format!("plik ma {} KB (limit {kib} KB)", kilobytes(size));
            out.push(Violation::new("ST-25", path, None, message));
        }
    };
    limit("AGENTS.md", 13);
    limit("docs/SLOWNIK.md", 24);
    for entry in ctx.repo.entries.iter().filter(|e| is_category_file(&e.path)) {
        limit(&entry.path, 32);
    }
    let Some(category) = ctx.repo.text(STATUS).and_then(current_category) else { return };
    let prefix = format!("docs/{}/{}-", &category[..3], &category[4..]);
    let Some(file) = ctx.repo.entries.iter().find(|e| e.path.starts_with(&prefix) && is_category_file(&e.path)) else {
        return;
    };
    let reading = ["AGENTS.md", "docs/SLOWNIK.md", STATUS, file.path.as_str()];
    let total: u64 = reading.iter().filter_map(|p| ctx.repo.get(p)).map(|e| e.size).sum();
    if total > 80 * KIB {
        let message = format!("lektura startowa ma {} KB (limit 80 KB): {}", kilobytes(total), reading.join(", "));
        out.push(Violation::new("ST-25", STATUS, None, message));
    }
}

#[cfg(test)]
mod tests {
    use super::super::testing::run;
    use super::*;

    #[test]
    fn status_limits_lines_and_width() {
        let long = "x".repeat(201);
        let mut text = format!("<!-- komentarz\nna dwie linie -->\n{long}\n");
        text.push_str(&"linia\n".repeat(59));
        assert_eq!(
            run(status, &[(STATUS, text.as_str())]),
            vec!["ST-11 docs/STATUS.md:3: linia ma 201 znaków (limit 200)"]
        );
        text.push_str("jedna za dużo\n");
        assert_eq!(run(status, &[(STATUS, text.as_str())]).len(), 2);
    }

    #[test]
    fn index_matches_files_both_ways() {
        let text = "# INDEKS\n| `INDEKS.md` | `STATUS.md` | `../AGENTS.md` | `PETLA-N.md` | `P01/` |\n```\n`BRAK.md`\n```\n| `ZNIKNAL.md` |\n";
        let files = [
            (INDEX, text),
            (STATUS, ""),
            ("AGENTS.md", ""),
            ("docs/P01/K01-A.md", ""),
            ("docs/raporty/P01-K01.md", ""),
            ("docs/NOWY.md", ""),
        ];
        assert_eq!(
            run(index, &files),
            vec![
                "ST-19 docs/INDEKS.md:6: wymieniony plik docs/ZNIKNAL.md nie istnieje",
                "ST-19 docs/NOWY.md: plik nie jest opisany w docs/INDEKS.md",
            ]
        );
    }

    #[test]
    fn references_need_entries() {
        let hak = |n: u32| format!("HAK-{n:03}");
        let war = |n: u32| format!("WAR-{n:03}");
        let hooks = format!("## {} [x] Objaw\n", hak(1));
        let workshop = format!("## {} [x] Objaw\n", war(2));
        let code = format!("// {}, {} i {}, ale nie X{} ani {}0\n", hak(1), war(2), hak(9), hak(9), hak(9));
        let files =
            [("docs/HACZYKI.md", hooks.as_str()), ("docs/WARSZTAT.md", workshop.as_str()), ("src/a.ts", code.as_str())];
        assert_eq!(
            run(references, &files),
            vec![format!("ST-20 src/a.ts:1: {} nie ma wpisu w docs/HACZYKI.md", hak(9))]
        );
    }

    #[test]
    fn templates_only_in_docs_and_root() {
        let field = format!("{{{{{}}}}}", "NAZWA");
        let text = format!("Tytuł: {field}, ale {{{{mała}}}} nie\n");
        let files = [
            ("docs/A.md", text.as_str()),
            ("README.md", text.as_str()),
            ("src/a.ts", text.as_str()),
            ("docs/szablony/B.md", text.as_str()),
        ];
        assert_eq!(
            run(templates, &files),
            vec![
                format!("ST-24 README.md:1: niewypełnione pole szablonu {field}"),
                format!("ST-24 docs/A.md:1: niewypełnione pole szablonu {field}"),
            ]
        );
    }

    #[test]
    fn budget_counts_kibibytes() {
        let agents = "a".repeat(13 * 1024 + 1);
        let category = "k".repeat(30 * 1024);
        let glossary = "s".repeat(20 * 1024);
        let status = format!("**Kategoria:** P01-K02 Dane\n{}", "s".repeat(20 * 1024));
        let files = [
            ("AGENTS.md", agents.as_str()),
            ("docs/SLOWNIK.md", glossary.as_str()),
            (STATUS, status.as_str()),
            ("docs/P01/K02-DANE.md", category.as_str()),
        ];
        let result = run(budget, &files);
        assert_eq!(result[0], "ST-25 AGENTS.md: plik ma 13,0 KB (limit 13 KB)");
        assert!(result[1].starts_with("ST-25 docs/STATUS.md: lektura startowa ma 83,0 KB (limit 80 KB)"));
        assert_eq!(result.len(), 2);
    }

    #[test]
    fn reads_current_category() {
        assert_eq!(current_category("**Kategoria:** P01-K03 Zgarnianie"), Some("P01-K03"));
        assert_eq!(current_category("**Kategoria:** brak"), None);
    }
}
