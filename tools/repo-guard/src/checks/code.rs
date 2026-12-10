//! Kontrole plików z kodem: ST-10 (komentarze w CSS, stylach Svelte i Ruście; resztę pilnuje ESLint, D-0042),
//! ST-26 (opis komponentu Svelte) i ST-27 (opis pliku w pierwszych 6 liniach, bez pustych linii, oraz brak
//! identyfikatorów etapów i znaku paragrafu w komentarzach).
use super::{Context, Violation};
use crate::comments::{self, Comment, Kind, Lang, Region};

const LIMIT: usize = 3;
const HEADER_LIMIT: usize = 6;

pub fn check(ctx: &Context, out: &mut Vec<Violation>) {
    for entry in &ctx.repo.entries {
        let (Some(lang), Some(text)) = (comments::lang_of(&entry.path), entry.text()) else { continue };
        file(&entry.path, text, lang, out);
    }
}

fn file(path: &str, text: &str, lang: Lang, out: &mut Vec<Violation>) {
    let list = comments::comments(text, lang);
    let groups = comments::groups(&list);
    let header_line = if lang == Lang::Js && text.starts_with("#!") { 2 } else { 1 };
    let header = groups
        .first()
        .filter(|g| lang != Lang::Svelte && g[0].own_line && g[0].start == header_line && g[0].kind != Kind::Html);
    if lang == Lang::Svelte {
        component(path, text, list.first(), out);
    } else {
        file_header(path, header.copied(), header_line, out);
    }
    for (n, group) in groups.iter().enumerate() {
        let counted = match lang {
            Lang::Css | Lang::Rust => true,
            Lang::Svelte => group[0].region == Region::Style,
            Lang::Js => false,
        };
        let limit = if n == 0 && header.is_some() { HEADER_LIMIT } else { LIMIT };
        let count = group.iter().flat_map(Comment::lines).filter(|(_, l)| !l.is_empty()).count();
        if counted && count > limit {
            let message = format!("komentarz ma za dużo linii treści: {count} (limit {limit})");
            out.push(Violation::new("ST-10", path, Some(group[0].start), message));
        }
    }
    for comment in &list {
        history(path, comment, out);
    }
}

fn empty_lines(path: &str, group: &[Comment], id: &'static str, what: &str, out: &mut Vec<Violation>) {
    for (line, content) in group.iter().flat_map(Comment::lines) {
        if content.is_empty() {
            out.push(Violation::new(id, path, Some(line), format!("pusta linia w {what}")));
        }
    }
}

fn file_header(path: &str, header: Option<&[Comment]>, start: usize, out: &mut Vec<Violation>) {
    let Some(group) = header else {
        out.push(Violation::new("ST-27", path, Some(start), "plik nie zaczyna się komentarzem z opisem tego, co robi"));
        return;
    };
    let last = start + HEADER_LIMIT - 1;
    let end = group[group.len() - 1].end;
    if end > last {
        let message = format!("opis pliku kończy się w linii {end}, a może najpóźniej w linii {last}");
        out.push(Violation::new("ST-27", path, Some(end), message));
    }
    empty_lines(path, group, "ST-27", "opisie pliku", out);
}

fn component(path: &str, text: &str, first: Option<&Comment>, out: &mut Vec<Violation>) {
    let first = first.filter(|c| c.kind == Kind::Html && c.start == 1);
    let Some(first) = first.filter(|_| text.starts_with("<!-- @component")) else {
        out.push(Violation::new("ST-26", path, Some(1), "plik .svelte nie zaczyna się opisem „<!-- @component”"));
        return;
    };
    if first.end > HEADER_LIMIT {
        let message =
            format!("opis komponentu kończy się w linii {}, a może najpóźniej w linii {HEADER_LIMIT}", first.end);
        out.push(Violation::new("ST-26", path, Some(first.end), message));
    }
    empty_lines(path, std::slice::from_ref(first), "ST-26", "opisie komponentu", out);
}

/// Identyfikator etapu `PXX-KYY-EZZ` z cyframi w miejscu liter.
fn stage_id(line: &str) -> Option<&str> {
    let b = line.as_bytes();
    let digits = |i: usize| b[i].is_ascii_digit() && b[i + 1].is_ascii_digit();
    (0..b.len().saturating_sub(10)).find_map(|i| {
        let fits = b[i] == b'P' && digits(i + 1) && b[i + 3] == b'-' && b[i + 4] == b'K' && digits(i + 5);
        let fits = fits && b[i + 7] == b'-' && b[i + 8] == b'E' && digits(i + 9);
        fits.then(|| &line[i..i + 11])
    })
}

fn history(path: &str, comment: &Comment, out: &mut Vec<Violation>) {
    for (n, line) in comment.text.split('\n').enumerate() {
        let number = Some(comment.start + n);
        if let Some(id) = stage_id(line) {
            let message = format!("identyfikator etapu {id} w komentarzu: historia pracy należy do gita");
            out.push(Violation::new("ST-27", path, number, message));
        }
        if line.contains('§') {
            out.push(Violation::new(
                "ST-27",
                path,
                number,
                "znak paragrafu w komentarzu: historia pracy należy do gita",
            ));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::super::testing::run;
    use super::check;

    #[test]
    fn accepts_file_with_header() {
        let files = [("src/a.ts", "// Liczy coś pożytecznego.\nexport const a = 1;\n")];
        assert!(run(check, &files).is_empty());
    }

    #[test]
    fn accepts_header_after_shebang_and_block_header() {
        let files = [
            ("scripts/a.mjs", "#!/usr/bin/env node\n// Robi coś.\nconsole.log(1);\n"),
            ("src/b.css", "/*\n * Style karty.\n */\n:root {}\n"),
            ("tools/c.rs", "//! Moduł.\n//! Druga linia.\nfn main() {}\n"),
        ];
        assert!(run(check, &files).is_empty());
    }

    #[test]
    fn reports_missing_late_and_gappy_headers() {
        let files = [
            ("src/a.ts", "export const a = 1;\n"),
            ("src/b.ts", "// 1\n// 2\n// 3\n// 4\n// 5\n// 6\n// 7\nexport {};\n"),
            ("src/c.ts", "// Opis.\n//\n// Dalej.\nexport {};\n"),
        ];
        assert_eq!(
            run(check, &files),
            vec![
                "ST-27 src/a.ts:1: plik nie zaczyna się komentarzem z opisem tego, co robi",
                "ST-27 src/b.ts:7: opis pliku kończy się w linii 7, a może najpóźniej w linii 6",
                "ST-27 src/c.ts:2: pusta linia w opisie pliku",
            ]
        );
    }

    #[test]
    fn reports_stage_ids_and_paragraph_signs_only_in_comments() {
        let id = format!("P0{}-K01-E02", 1);
        let text = format!("// Opis.\nconst s = '{id} §';\n// Dodane w {id}, patrz §2.\n");
        let files = [("src/a.ts", text.as_str())];
        assert_eq!(
            run(check, &files),
            vec![
                format!("ST-27 src/a.ts:3: identyfikator etapu {id} w komentarzu: historia pracy należy do gita"),
                "ST-27 src/a.ts:3: znak paragrafu w komentarzu: historia pracy należy do gita".to_string(),
            ]
        );
    }

    #[test]
    fn limits_comments_in_css_styles_and_rust_but_not_scripts() {
        let long = "/*\n * 1\n * 2\n * 3\n * 4\n */";
        let css = format!("/* Style. */\n{long}\na {{}}\n");
        let svelte = format!("<!-- @component Opis. -->\n<script>\n{long}\n</script>\n<style>\n{long}\n</style>\n");
        let rust = "//! Opis.\nfn a() {}\n// 1\n// 2\n// 3\n// 4\nfn b() {}\n";
        let ts = format!("// Opis.\n{long}\nexport {{}};\n");
        let files = [("a.css", css.as_str()), ("A.svelte", svelte.as_str()), ("a.rs", rust), ("a.ts", ts.as_str())];
        assert_eq!(
            run(check, &files),
            vec![
                "ST-10 A.svelte:11: komentarz ma za dużo linii treści: 4 (limit 3)",
                "ST-10 a.css:2: komentarz ma za dużo linii treści: 4 (limit 3)",
                "ST-10 a.rs:3: komentarz ma za dużo linii treści: 4 (limit 3)",
            ]
        );
    }

    #[test]
    fn checks_component_description() {
        let files = [
            ("src/A.svelte", "<!-- @component Opis. -->\n<p>x</p>\n"),
            ("src/B.svelte", "<script>\n</script>\n"),
            ("src/C.svelte", "<!-- @component\n1\n2\n3\n4\n5\n6\n-->\n"),
        ];
        assert_eq!(
            run(check, &files),
            vec![
                "ST-26 src/B.svelte:1: plik .svelte nie zaczyna się opisem „<!-- @component”",
                "ST-26 src/C.svelte:8: opis komponentu kończy się w linii 8, a może najpóźniej w linii 6",
            ]
        );
    }

    #[test]
    fn skips_negative_eslint_fixtures() {
        let files = [("tests/lint-fixtures/src/a.ts", "export const a = 1;\n")];
        assert!(run(check, &files).is_empty());
    }
}
