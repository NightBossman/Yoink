//! Kontrole plików i ścieżek: ST-12 (niedozwolone pliki), ST-13 (dowiązania i podmoduły), ST-14 (zawartość robocza),
//! ST-15 (testy poza src/), ST-16 (artefakty i rozmiar), ST-17 (kodowanie) i ST-18 (nazwy i pliki fundamentalne).
use super::docs::STATUS;
use super::{Context, Violation};
use crate::repo::{Entry, MODE_SUBMODULE, MODE_SYMLINK};
use crate::text::{extension, file_name, line_of};

const MAX_SIZE: u64 = 5 * 1024 * 1024;
const ARTIFACT_DIRS: &[&str] =
    &["node_modules", "dist", ".cache", "coverage", "playwright-report", "test-results", "web-ext-artifacts", "target"];
const FUNDAMENTAL: &[&str] = &[
    "AGENTS.md",
    "CLAUDE.md",
    "GEMINI.md",
    "docs/STATUS.md",
    "docs/INDEKS.md",
    "docs/SLOWNIK.md",
    "docs/KONCEPCJA.md",
    "docs/DECYZJE.md",
    "docs/HACZYKI.md",
    "docs/UWAGI.md",
    "docs/DLUG.md",
    "docs/ZDARZENIA.md",
    "docs/SKRZYNKA.md",
    "docs/WARSZTAT.md",
    "docs/STOPER.md",
    "docs/FORMATY.md",
    "SECURITY.md",
    "LICENSE",
];

pub fn check(ctx: &Context, out: &mut Vec<Violation>) {
    for entry in &ctx.repo.entries {
        let path = entry.path.as_str();
        let name = file_name(path);
        if let Some(why) = forbidden(entry) {
            out.push(Violation::new("ST-12", path, None, format!("niedozwolony plik: {why}")));
        }
        if entry.mode == MODE_SYMLINK {
            out.push(Violation::new(
                "ST-13",
                path,
                None,
                "dowiązanie symboliczne: strażnik go nie sprawdzi, wymaga innej kontroli",
            ));
        }
        if entry.mode == MODE_SUBMODULE {
            out.push(Violation::new(
                "ST-13",
                path,
                None,
                "podmoduł gita: strażnik go nie sprawdzi, wymaga innej kontroli",
            ));
        }
        if path.starts_with("_robocze/") || path.starts_with("_skrzynka/") {
            out.push(Violation::new("ST-14", path, None, "zawartość robocza nie może być śledzona przez gita"));
        }
        if path.starts_with("src/") && (name.contains(".test.") || name.contains(".spec.")) {
            out.push(Violation::new(
                "ST-15",
                path,
                None,
                "plik testów w src/: testy leżą w tests/, lustrzanie do src/",
            ));
        }
        if let Some(dir) = path.split('/').rev().skip(1).find(|dir| ARTIFACT_DIRS.contains(dir)) {
            out.push(Violation::new("ST-16", path, None, format!("artefakt z folderu {dir}/ nie może być śledzony")));
        }
        if entry.size > MAX_SIZE {
            let message = format!(
                "plik ma {:.1} MB (limit 5 MB bez wyjątku ST-16 w konfiguracji strażnika)",
                entry.size as f64 / 1048576.0
            );
            out.push(Violation::new("ST-16", path, None, message.replace('.', ",")));
        }
        if ctx.config.is_text(path) {
            encoding(entry, out);
        }
        if !path.is_ascii() {
            out.push(Violation::new("ST-18", path, None, "ścieżka zawiera znaki spoza ASCII"));
        }
    }
    fundamentals(ctx, out);
}

fn forbidden(entry: &Entry) -> Option<&'static str> {
    let name = file_name(&entry.path).to_ascii_lowercase();
    let ext = extension(&name).unwrap_or("");
    let archive = matches!(ext, "zip" | "gz" | "tgz" | "xz" | "bz2" | "7z" | "tar" | "tab");
    let token = |text: &str| ["_authToken", "_auth=", "_password"].iter().any(|t| text.contains(t));
    if name == ".env" || name.starts_with(".env.") {
        Some("plik środowiska z sekretami")
    } else if matches!(ext, "pem" | "key" | "p12" | "pfx") {
        Some("klucz prywatny albo certyfikat z kluczem")
    } else if ["id_rsa", "id_dsa", "id_ecdsa", "id_ed25519"].iter().any(|k| name.starts_with(k)) {
        Some("klucz SSH")
    } else if matches!(ext, "jks" | "keystore") {
        Some("keystore")
    } else if name == ".npmrc" && entry.text().is_some_and(token) {
        Some(".npmrc z tokenem")
    } else if ext == "xpi" {
        Some("spakowany dodatek: pliki .xpi trafiają do wydań na GitHubie, nie do gita")
    } else if name.contains("polimorf") && archive {
        Some("źródło słownika odmian: trzyma je .cache/, nie repo")
    } else {
        None
    }
}

fn encoding(entry: &Entry, out: &mut Vec<Violation>) {
    let Some(bytes) = &entry.content else { return };
    let path = entry.path.as_str();
    if bytes.starts_with(&[0xEF, 0xBB, 0xBF]) {
        out.push(Violation::new("ST-17", path, Some(1), "plik ma BOM: zapisuj UTF-8 bez BOM"));
    }
    let text = match std::str::from_utf8(bytes) {
        Ok(text) => text,
        Err(error) => {
            let line = bytes[..error.valid_up_to()].iter().filter(|&&b| b == b'\n').count() + 1;
            out.push(Violation::new("ST-17", path, Some(line), "plik nie jest poprawnym UTF-8"));
            return;
        }
    };
    if let Some(offset) = text.find('\r') {
        out.push(Violation::new(
            "ST-17",
            path,
            Some(line_of(text, offset)),
            "koniec linii CRLF: dozwolony jest tylko LF",
        ));
    }
}

/// Plik bieżącej pętli z linii `**Pętla:** PNN` w STATUS, np. `docs/PETLA-1.md`.
fn loop_file(status: &str) -> Option<String> {
    let line = status.lines().find(|l| l.contains("**Pętla:**"))?;
    let rest = &line[line.find("**Pętla:**")? + "**Pętla:**".len()..];
    let digits: String = rest.trim_start().strip_prefix('P')?.chars().take_while(char::is_ascii_digit).collect();
    let number: u32 = digits.parse().ok()?;
    Some(format!("docs/PETLA-{number}.md"))
}

fn fundamentals(ctx: &Context, out: &mut Vec<Violation>) {
    let mut required: Vec<String> = FUNDAMENTAL.iter().map(|p| p.to_string()).collect();
    match ctx.repo.text(STATUS).map(loop_file) {
        Some(Some(file)) => required.push(file),
        Some(None) => out.push(Violation::new(
            "ST-18",
            STATUS,
            None,
            "nie da się ustalić bieżącej pętli z linii „**Pętla:** PNN”",
        )),
        None => {}
    }
    for path in &required {
        if ctx.repo.get(path).is_some() {
            continue;
        }
        match ctx.repo.entries.iter().find(|e| e.path.eq_ignore_ascii_case(path)) {
            Some(other) => {
                let message = format!("zła wielkość liter w nazwie pliku fundamentalnego: powinno być {path}");
                out.push(Violation::new("ST-18", &other.path, None, message));
            }
            None => out.push(Violation::new("ST-18", path, None, "brak pliku fundamentalnego")),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::super::testing::run;
    use super::*;
    use crate::config::Config;
    use crate::repo::Repo;

    fn run_entries(entries: Vec<Entry>) -> Vec<String> {
        let repo = Repo::new(entries);
        let config = Config::parse(include_str!("../../config.json")).expect("config.json");
        let ctx = Context { repo: &repo, config: &config, private_words: &[], tags: &[] };
        let mut out = Vec::new();
        check(&ctx, &mut out);
        out.iter().map(|v| v.to_string()).filter(|v| !v.contains("pliku fundamentalnego")).collect()
    }

    fn entry(path: &str, mode: &str, size: u64, content: Option<&[u8]>) -> Entry {
        Entry { path: path.to_string(), mode: mode.to_string(), size, content: content.map(<[u8]>::to_vec) }
    }

    #[test]
    fn reports_forbidden_and_misplaced_files() {
        let result = run_entries(vec![
            entry(".env.local", "100644", 1, None),
            entry("keys/id_ed25519", "100644", 1, None),
            entry("cert/a.pem", "100644", 1, None),
            entry(".npmrc", "100644", 30, Some(b"//registry/:_authToken=x\n")),
            entry("yoink.xpi", "100644", 1, None),
            entry("PoliMorf-0.6.7.tab.gz", "100644", 1, None),
            entry("link", MODE_SYMLINK, 0, None),
            entry("vendor/lib", MODE_SUBMODULE, 0, None),
            entry("_robocze/notatka.md", "100644", 1, Some(b"x")),
            entry("src/a.test.ts", "100644", 1, Some(b"x")),
            entry("tools/repo-guard/target/release/x", "100644", 1, None),
            entry("big.bin", "100644", 6 * 1024 * 1024, None),
        ]);
        let ids: Vec<&str> = result.iter().map(|v| &v[..5]).collect();
        assert_eq!(
            ids,
            [
                "ST-12", "ST-12", "ST-12", "ST-14", "ST-16", "ST-12", "ST-12", "ST-13", "ST-15", "ST-16", "ST-13",
                "ST-12"
            ]
        );
    }

    #[test]
    fn checks_encoding_of_text_files() {
        let result = run_entries(vec![
            entry("a.md", "100644", 4, Some(b"\xEF\xBB\xBFa\n")),
            entry("b.md", "100644", 4, Some(b"a\r\nb")),
            entry("c.md", "100644", 3, Some(b"a\n\xFF")),
            entry("d.webp", "100644", 3, Some(b"\xFF\r\n")),
        ]);
        assert_eq!(
            result,
            vec![
                "ST-17 a.md:1: plik ma BOM: zapisuj UTF-8 bez BOM",
                "ST-17 b.md:1: koniec linii CRLF: dozwolony jest tylko LF",
                "ST-17 c.md:2: plik nie jest poprawnym UTF-8",
            ]
        );
    }

    #[test]
    fn requires_fundamental_files_with_exact_case() {
        let mut files: Vec<(&str, &str)> = FUNDAMENTAL.iter().map(|p| (*p, "")).collect();
        files.retain(|(p, _)| *p != "docs/STATUS.md" && *p != "LICENSE");
        files.push(("docs/STATUS.MD", ""));
        files.push(("ścieżka.md", ""));
        assert_eq!(
            run(check, &files),
            vec![
                "ST-18 ścieżka.md: ścieżka zawiera znaki spoza ASCII",
                "ST-18 docs/STATUS.MD: zła wielkość liter w nazwie pliku fundamentalnego: powinno być docs/STATUS.md",
                "ST-18 LICENSE: brak pliku fundamentalnego",
            ]
        );
    }

    #[test]
    fn requires_current_loop_file() {
        assert_eq!(loop_file("**Pętla:** P01 · **Kategoria:** P01-K01").as_deref(), Some("docs/PETLA-1.md"));
        assert_eq!(loop_file("**Pętla:** brak"), None);
    }
}
