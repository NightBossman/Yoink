//! Kontrola ST-22: w plikach tekstowych nie ma ścieżek z profilu użytkownika Windows, adresów IP z sieci lokalnej
//! ani prywatnych słów z komputera (nazwa komputera, nazwa sieci), które podaje skrypt uruchamiający strażnika.
use super::{Context, Violation};
use crate::text::{is_word_byte, line_of};

const SHARED_PROFILES: &[&str] = &["public", "default", "all"];

pub fn check(ctx: &Context, out: &mut Vec<Violation>) {
    for entry in &ctx.repo.entries {
        let Some(text) = entry.text() else { continue };
        let mut report = |offset: usize, message: &str| {
            out.push(Violation::new("ST-22", &entry.path, Some(line_of(text, offset)), message));
        };
        let lower = text.to_ascii_lowercase();
        for offset in profile_paths(&lower) {
            report(offset, "ścieżka z profilu użytkownika: w repo tylko ścieżki względne wobec repo");
        }
        for offset in private_ips(text) {
            report(offset, "adres IP z sieci lokalnej");
        }
        for word in ctx.private_words {
            for offset in whole_words(&lower, &word.to_ascii_lowercase()) {
                report(offset, "prywatna nazwa z tego komputera (nazwa komputera albo sieci)");
            }
        }
    }
}

fn is_separator(b: u8) -> bool {
    b == b'\\' || b == b'/'
}

/// Ścieżki `C:\Users\<nazwa>`, `C:/Users/<nazwa>` i `/c/Users/<nazwa>` w tekście zamienionym na małe litery.
fn profile_paths(lower: &str) -> Vec<usize> {
    let b = lower.as_bytes();
    let mut result = Vec::new();
    for (p, _) in lower.match_indices("users") {
        let mut j = p;
        while j > 0 && is_separator(b[j - 1]) {
            j -= 1;
        }
        let drive = j >= 2
            && b[j - 1] == b':'
            && b[j - 2].is_ascii_alphabetic()
            && (j < 3 || !b[j - 3].is_ascii_alphanumeric());
        let unix = j >= 2 && b[j - 1].is_ascii_alphabetic() && b[j - 2] == b'/';
        if j == p || !(drive || unix) {
            continue;
        }
        let mut k = p + 5;
        while k < b.len() && is_separator(b[k]) {
            k += 1;
        }
        let start = k;
        while k < b.len() && (b[k].is_ascii_alphanumeric() || matches!(b[k], b'.' | b'_' | b'-')) {
            k += 1;
        }
        let named = k > p + 5 && start > p + 5 && b.get(start).is_some_and(u8::is_ascii_alphanumeric);
        if named && !SHARED_PROFILES.contains(&&lower[start..k]) {
            result.push(j - 2);
        }
    }
    result
}

fn octet(b: &[u8], i: usize) -> Option<(u32, usize)> {
    let len = b[i..].iter().take(3).take_while(|c| c.is_ascii_digit()).count();
    let value: u32 = std::str::from_utf8(&b[i..i + len]).ok()?.parse().ok()?;
    (len > 0 && value <= 255).then_some((value, i + len))
}

fn ipv4(b: &[u8], start: usize) -> Option<([u32; 4], usize)> {
    let mut parts = [0; 4];
    let mut i = start;
    for (n, part) in parts.iter_mut().enumerate() {
        if n > 0 {
            if b.get(i) != Some(&b'.') {
                return None;
            }
            i += 1;
        }
        let (value, next) = octet(b, i)?;
        *part = value;
        i = next;
    }
    let continues = b.get(i).is_some_and(u8::is_ascii_digit)
        || (b.get(i) == Some(&b'.') && b.get(i + 1).is_some_and(u8::is_ascii_digit));
    (!continues).then_some((parts, i))
}

fn private_ips(text: &str) -> Vec<usize> {
    let b = text.as_bytes();
    let mut result = Vec::new();
    let mut i = 0;
    while i < b.len() {
        let starts = b[i].is_ascii_digit() && (i == 0 || !(b[i - 1].is_ascii_digit() || b[i - 1] == b'.'));
        if let Some(([a, b2, _, _], end)) = ipv4(b, i).filter(|_| starts) {
            if a == 10 || (a == 172 && (16..=31).contains(&b2)) || (a == 192 && b2 == 168) || (a == 169 && b2 == 254) {
                result.push(i);
            }
            i = end;
        } else {
            i += 1;
        }
    }
    result
}

fn whole_words(lower: &str, word: &str) -> Vec<usize> {
    let b = lower.as_bytes();
    lower
        .match_indices(word)
        .map(|(i, _)| i)
        .filter(|&i| (i == 0 || !is_word_byte(b[i - 1])) && b.get(i + word.len()).is_none_or(|&c| !is_word_byte(c)))
        .collect()
}

#[cfg(test)]
mod tests {
    use super::super::testing::run_with;
    use super::check;

    fn found(text: &str, private: &[&str]) -> Vec<String> {
        run_with(check, &[("a.md", text)], private, &[])
    }

    #[test]
    fn finds_windows_profile_paths() {
        let users = "Users";
        let samples = [
            format!("C:\\{users}\\jan\\x"),
            format!("c:/{users}/jan"),
            format!("/c/{users}/jan"),
            format!("{{\"p\": \"C:\\\\{users}\\\\jan\"}}"),
        ];
        for sample in &samples {
            assert_eq!(found(sample, &[]).len(), 1, "{sample}");
        }
    }

    #[test]
    fn ignores_placeholders_and_shared_profiles() {
        let users = "Users";
        for sample in [
            format!("/c/{users}/..."),
            format!("C:\\{users}\\<nazwa>"),
            format!("C:\\{users}\\Public"),
            format!("My{users}/jan"),
        ] {
            assert!(found(&sample, &[]).is_empty(), "{sample}");
        }
    }

    #[test]
    fn finds_private_addresses_only() {
        let ip = |a: u32, b: u32| format!("{a}.{b}.1.10");
        let others = "8.8.8.8 127.0.0.1 1.10.0.0.1 wersja 10.9.0";
        let text = format!("{} {} {} {} {others}", ip(10, 0), ip(172, 20), ip(192, 168), ip(169, 254));
        assert_eq!(found(&text, &[]).len(), 4);
    }

    #[test]
    fn finds_private_words_as_whole_words() {
        let text = "Sieć DomowaSiec i domowasiec, ale nie xdomowasiec\n";
        assert_eq!(
            found(text, &["DomowaSiec"]),
            vec![
                "ST-22 a.md:1: prywatna nazwa z tego komputera (nazwa komputera albo sieci)",
                "ST-22 a.md:1: prywatna nazwa z tego komputera (nazwa komputera albo sieci)",
            ]
        );
    }
}
