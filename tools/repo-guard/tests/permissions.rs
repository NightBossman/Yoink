//! Sprawdza, że lista dozwolonych uprawnień w konfiguracji strażnika jest dokładnie tabelą uprawnień z sekcji
//! „Prywatność i uprawnienia” w KONCEPCJI, żeby obie listy się nie rozjechały (ST-28).
use repo_guard::config::Config;

const CONCEPT: &str = include_str!("../../../docs/KONCEPCJA.md");
const CONFIG: &str = include_str!("../config.json");

/// Pierwszy fragment w odwrotnych apostrofach z pierwszej kolumny każdego wiersza tabeli w sekcji.
fn concept_permissions() -> Vec<String> {
    let section = CONCEPT.split("## Prywatność i uprawnienia").nth(1).expect("sekcja uprawnień w KONCEPCJI");
    let section = section.split("\n## ").next().unwrap_or(section);
    section
        .lines()
        .filter(|line| line.starts_with("| "))
        .filter_map(|line| {
            let cell = line.split('|').nth(1)?;
            let start = cell.find('`')? + 1;
            let end = start + cell[start..].find('`')?;
            Some(cell[start..end].to_string())
        })
        .collect()
}

#[test]
fn allowed_permissions_match_concept() {
    let mut from_concept = concept_permissions();
    let mut from_config = Config::parse(CONFIG).expect("config.json").manifest.allowed_permissions;
    from_concept.sort();
    from_config.sort();
    assert!(!from_concept.is_empty());
    assert_eq!(from_config, from_concept);
}
