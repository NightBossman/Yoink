//! Drobne narzędzia do ścieżek i tekstu wspólne dla kontroli: nazwa i rozszerzenie pliku, numer linii dla pozycji
//! w tekście, rozmiar w kilobajtach z przecinkiem i dopasowanie ścieżki do przedrostka z konfiguracji.

/// Nazwa pliku bez folderów, np. `index.ts` dla `src/background/index.ts`.
pub fn file_name(path: &str) -> &str {
    path.rsplit('/').next().unwrap_or(path)
}

/// Rozszerzenie bez kropki; pliki w rodzaju `.gitignore` nie mają rozszerzenia.
pub fn extension(path: &str) -> Option<&str> {
    let name = file_name(path);
    match name.rsplit_once('.') {
        Some((stem, ext)) if !stem.is_empty() => Some(ext),
        _ => None,
    }
}

/// Numer linii (od 1) dla pozycji bajtu w tekście.
pub fn line_of(text: &str, offset: usize) -> usize {
    let end = offset.min(text.len());
    text.as_bytes()[..end].iter().filter(|&&b| b == b'\n').count() + 1
}

/// Pierwsza linia, w której występuje podany napis.
pub fn line_of_str(text: &str, needle: &str) -> Option<usize> {
    text.find(needle).map(|offset| line_of(text, offset))
}

/// Przedrostek z ukośnikiem na końcu obejmuje cały folder, a bez niego tylko dokładnie ten plik.
pub fn matches_prefix(path: &str, pattern: &str) -> bool {
    if pattern.ends_with('/') { path.starts_with(pattern) } else { path == pattern }
}

/// Rozmiar w kilobajtach (1024 bajty) z jednym miejscem po przecinku, jak w polskim tekście.
pub fn kilobytes(bytes: u64) -> String {
    format!("{:.1}", bytes as f64 / 1024.0).replace('.', ",")
}

/// Czy bajt może należeć do słowa przy szukaniu całych słów i identyfikatorów.
pub fn is_word_byte(b: u8) -> bool {
    b.is_ascii_alphanumeric() || b == b'_'
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names_and_extensions() {
        assert_eq!(file_name("src/a/b.ts"), "b.ts");
        assert_eq!(extension("src/a/b.test.ts"), Some("ts"));
        assert_eq!(extension(".gitignore"), None);
        assert_eq!(extension("LICENSE"), None);
    }

    #[test]
    fn lines_and_sizes() {
        assert_eq!(line_of("a\nb\nc", 4), 3);
        assert_eq!(line_of_str("a\nb\nc", "c"), Some(3));
        assert_eq!(kilobytes(13 * 1024 + 512), "13,5");
    }

    #[test]
    fn prefixes() {
        assert!(matches_prefix("docs/szablony/A.md", "docs/szablony/"));
        assert!(matches_prefix("docs/A.md", "docs/A.md"));
        assert!(!matches_prefix("docs/AB.md", "docs/A"));
    }
}
