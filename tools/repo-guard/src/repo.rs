//! Pliki repo do sprawdzenia: w pełnym przebiegu śledzone i nowe, nieignorowane pliki z kopii roboczej,
//! a w trybie --staged dokładna zawartość indeksu gita, odczytana jednym wywołaniem `git cat-file --batch`.
use crate::config::Config;
use std::collections::HashMap;
use std::io::{BufRead, BufReader, Read, Write};
use std::process::{Command, Stdio};

pub const MODE_SYMLINK: &str = "120000";
pub const MODE_SUBMODULE: &str = "160000";
const MODE_FILE: &str = "100644";

pub struct Entry {
    pub path: String,
    /// Tryb z indeksu gita, np. `100644`, `100755`, `120000` (dowiązanie) albo `160000` (podmoduł).
    pub mode: String,
    pub size: u64,
    /// Treść wczytana tylko dla plików tekstowych.
    pub content: Option<Vec<u8>>,
}

impl Entry {
    /// Treść jako tekst, jeśli plik jest tekstowy i jest poprawnym UTF-8.
    pub fn text(&self) -> Option<&str> {
        self.content.as_deref().and_then(|bytes| std::str::from_utf8(bytes).ok())
    }
}

pub struct Repo {
    pub entries: Vec<Entry>,
    index: HashMap<String, usize>,
}

impl Repo {
    pub fn new(mut entries: Vec<Entry>) -> Repo {
        entries.sort_by(|a, b| a.path.cmp(&b.path));
        entries.dedup_by(|a, b| a.path == b.path);
        let index = entries.iter().enumerate().map(|(i, e)| (e.path.clone(), i)).collect();
        Repo { entries, index }
    }

    /// Repo z samych plików tekstowych o podanej treści, do testów kontroli.
    pub fn from_files(files: &[(&str, &str)]) -> Repo {
        let entries = files
            .iter()
            .map(|(path, text)| Entry {
                path: path.to_string(),
                mode: MODE_FILE.to_string(),
                size: text.len() as u64,
                content: Some(text.as_bytes().to_vec()),
            })
            .collect();
        Repo::new(entries)
    }

    pub fn get(&self, path: &str) -> Option<&Entry> {
        self.index.get(path).map(|&i| &self.entries[i])
    }

    pub fn text(&self, path: &str) -> Option<&str> {
        self.get(path).and_then(Entry::text)
    }
}

fn git(args: &[&str]) -> Result<Vec<u8>, String> {
    let output = Command::new("git").args(args).output().map_err(|e| format!("nie udało się uruchomić gita: {e}"))?;
    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git {} zakończył się błędem: {}", args.join(" "), stderr.trim()));
    }
    Ok(output.stdout)
}

fn records(output: &[u8]) -> impl Iterator<Item = String> + '_ {
    output.split(|&b| b == 0).filter(|r| !r.is_empty()).map(|r| String::from_utf8_lossy(r).into_owned())
}

/// Przechodzi do katalogu głównego repo, żeby ścieżki z gita i z dysku znaczyły to samo.
pub fn enter_root() -> Result<(), String> {
    let root = git(&["rev-parse", "--show-toplevel"])?;
    let root = String::from_utf8_lossy(&root).trim().to_string();
    std::env::set_current_dir(&root).map_err(|e| format!("nie udało się przejść do {root}: {e}"))
}

/// Zawartość pliku z indeksu; gdy pliku w indeksie nie ma, z kopii roboczej.
pub fn staged_text(path: &str) -> Result<String, String> {
    match git(&["show", &format!(":{path}")]) {
        Ok(bytes) => String::from_utf8(bytes).map_err(|_| format!("{path} w indeksie nie jest poprawnym UTF-8")),
        Err(_) => std::fs::read_to_string(path).map_err(|e| format!("nie udało się odczytać {path}: {e}")),
    }
}

/// Tagi repo, potrzebne tylko do sprawdzenia wersji z updates.json (ST-21).
pub fn tags() -> Result<Vec<String>, String> {
    Ok(String::from_utf8_lossy(&git(&["tag", "--list"])?).lines().map(str::to_string).collect())
}

struct IndexEntry {
    mode: String,
    oid: String,
    path: String,
}

fn index_entries() -> Result<Vec<IndexEntry>, String> {
    let mut list: Vec<IndexEntry> = Vec::new();
    for record in records(&git(&["ls-files", "-s", "-z"])?) {
        let (meta, path) = record.split_once('\t').ok_or("nieczytelny wynik git ls-files")?;
        let mut parts = meta.split(' ');
        let (Some(mode), Some(oid)) = (parts.next(), parts.next()) else {
            return Err("nieczytelny wynik git ls-files".to_string());
        };
        if list.last().is_some_and(|last| last.path == path) {
            continue;
        }
        list.push(IndexEntry { mode: mode.to_string(), oid: oid.to_string(), path: path.to_string() });
    }
    Ok(list)
}

/// Treści obiektów gita w podanej kolejności; wejście pisze osobny wątek, żeby potoki się nie zablokowały.
fn cat_files(oids: Vec<String>) -> Result<Vec<Vec<u8>>, String> {
    let mut child = Command::new("git")
        .args(["cat-file", "--batch"])
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .spawn()
        .map_err(|e| format!("nie udało się uruchomić git cat-file: {e}"))?;
    let count = oids.len();
    let mut stdin = child.stdin.take().ok_or("brak wejścia git cat-file")?;
    let writer = std::thread::spawn(move || {
        let input: String = oids.iter().map(|oid| format!("{oid}\n")).collect();
        let _ = stdin.write_all(input.as_bytes());
    });
    let mut reader = BufReader::new(child.stdout.take().ok_or("brak wyjścia git cat-file")?);
    let mut result = Vec::with_capacity(count);
    let broken = |e: std::io::Error| format!("błąd odczytu z git cat-file: {e}");
    for _ in 0..count {
        let mut header = String::new();
        reader.read_line(&mut header).map_err(broken)?;
        let size = header
            .trim_end()
            .rsplit(' ')
            .next()
            .and_then(|s| s.parse::<usize>().ok())
            .ok_or_else(|| format!("nieczytelna odpowiedź git cat-file: {}", header.trim_end()))?;
        let mut content = vec![0; size];
        reader.read_exact(&mut content).map_err(broken)?;
        let mut newline = [0u8; 1];
        reader.read_exact(&mut newline).map_err(broken)?;
        result.push(content);
    }
    let _ = writer.join();
    let _ = child.wait();
    Ok(result)
}

/// Dokładna zawartość przygotowana do commita.
pub fn load_staged(config: &Config) -> Result<Repo, String> {
    let index = index_entries()?;
    let blobs: Vec<String> = index.iter().filter(|e| e.mode.starts_with("100")).map(|e| e.oid.clone()).collect();
    let mut contents = cat_files(blobs)?.into_iter();
    let mut entries = Vec::with_capacity(index.len());
    for e in index {
        let (size, content) = if e.mode.starts_with("100") {
            let bytes = contents.next().ok_or("git cat-file zwrócił za mało obiektów")?;
            (bytes.len() as u64, config.is_text(&e.path).then_some(bytes))
        } else {
            (0, None)
        };
        entries.push(Entry { path: e.path, mode: e.mode, size, content });
    }
    Ok(Repo::new(entries))
}

fn push_worktree(entries: &mut Vec<Entry>, path: String, mode: &str, config: &Config) {
    let entry = |size, content| Entry { path: path.clone(), mode: mode.to_string(), size, content };
    if mode == MODE_SUBMODULE {
        entries.push(entry(0, None));
        return;
    }
    let Ok(meta) = std::fs::symlink_metadata(&path) else { return };
    if meta.file_type().is_symlink() {
        entries.push(Entry { mode: MODE_SYMLINK.to_string(), ..entry(0, None) });
    } else if meta.is_file() {
        let content = if config.is_text(&path) { std::fs::read(&path).ok() } else { None };
        entries.push(entry(meta.len(), content));
    }
}

/// Pliki śledzone i nowe, nieignorowane, w stanie z kopii roboczej; pliki usunięte z dysku są pomijane.
pub fn load_worktree(config: &Config) -> Result<Repo, String> {
    let mut entries = Vec::new();
    for e in index_entries()? {
        push_worktree(&mut entries, e.path, &e.mode, config);
    }
    for path in records(&git(&["ls-files", "-z", "--others", "--exclude-standard"])?) {
        push_worktree(&mut entries, path, MODE_FILE, config);
    }
    Ok(Repo::new(entries))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_files_by_path() {
        let repo = Repo::from_files(&[("b.md", "B"), ("a.md", "A")]);
        assert_eq!(repo.entries[0].path, "a.md");
        assert_eq!(repo.text("b.md"), Some("B"));
        assert!(repo.get("c.md").is_none());
    }
}
