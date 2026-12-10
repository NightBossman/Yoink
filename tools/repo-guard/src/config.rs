//! Konfiguracja strażnika z pliku tools/repo-guard/config.json: rozszerzenia i nazwy plików tekstowych, wyjątki
//! od kontroli jako przedrostki ścieżek przy identyfikatorze kontroli i wartości manifestu pilnowane przez ST-28.
use crate::text::{extension, file_name, matches_prefix};
use serde_json::Value;
use std::collections::HashMap;

pub const CONFIG_PATH: &str = "tools/repo-guard/config.json";

/// Wartości źródłowego manifestu, których zmiana jest sprawą zastrzeżoną dla właściciela (ST-28).
pub struct Manifest {
    pub path: String,
    pub id: String,
    pub data_collection: String,
    pub update_url: String,
    pub default_area: String,
    pub strict_min_version: String,
    pub allowed_permissions: Vec<String>,
}

pub struct Config {
    pub text_extensions: Vec<String>,
    /// Nazwy plików bez rozszerzenia (`LICENSE`) albo foldery z ukośnikiem na końcu (`.githooks/`).
    pub text_files: Vec<String>,
    pub exceptions: HashMap<String, Vec<String>>,
    /// Przedrostki ścieżek skompilowanego słownika odmian, który wymaga wpisu PoliMorfu w AUTORZY.md (ST-23).
    pub dictionary_files: Vec<String>,
    pub manifest: Manifest,
}

fn field<'a>(value: &'a Value, key: &str) -> Result<&'a Value, String> {
    value.get(key).ok_or_else(|| format!("w {CONFIG_PATH} brak pola „{key}”"))
}

fn string(value: &Value, key: &str) -> Result<String, String> {
    field(value, key)?
        .as_str()
        .map(str::to_string)
        .ok_or_else(|| format!("pole „{key}” w {CONFIG_PATH} musi być napisem"))
}

fn strings(value: &Value, key: &str) -> Result<Vec<String>, String> {
    let list = field(value, key)?.as_array().ok_or_else(|| format!("pole „{key}” w {CONFIG_PATH} musi być listą"))?;
    list.iter()
        .map(|item| {
            item.as_str()
                .map(str::to_string)
                .ok_or_else(|| format!("lista „{key}” w {CONFIG_PATH} może zawierać tylko napisy"))
        })
        .collect()
}

impl Config {
    pub fn parse(text: &str) -> Result<Config, String> {
        let root: Value =
            serde_json::from_str(text).map_err(|e| format!("{CONFIG_PATH} nie jest poprawnym JSON-em: {e}"))?;
        let exceptions = field(&root, "exceptions")?
            .as_object()
            .ok_or_else(|| format!("pole „exceptions” w {CONFIG_PATH} musi być obiektem"))?
            .keys()
            .map(|id| Ok((id.clone(), strings(&root["exceptions"], id)?)))
            .collect::<Result<HashMap<_, _>, String>>()?;
        let manifest = field(&root, "manifest")?;
        Ok(Config {
            text_extensions: strings(&root, "textExtensions")?,
            text_files: strings(&root, "textFiles")?,
            exceptions,
            dictionary_files: strings(&root, "dictionaryFiles")?,
            manifest: Manifest {
                path: string(manifest, "path")?,
                id: string(manifest, "id")?,
                data_collection: string(manifest, "dataCollection")?,
                update_url: string(manifest, "updateUrl")?,
                default_area: string(manifest, "defaultArea")?,
                strict_min_version: string(manifest, "strictMinVersion")?,
                allowed_permissions: strings(manifest, "allowedPermissions")?,
            },
        })
    }

    /// Czy plik jest tekstowy, czyli podlega kontroli kodowania i przeszukiwaniu treści.
    pub fn is_text(&self, path: &str) -> bool {
        let name = file_name(path);
        if self.text_files.iter().any(|f| name == f || (f.ends_with('/') && path.starts_with(f.as_str()))) {
            return true;
        }
        extension(path).is_some_and(|ext| self.text_extensions.iter().any(|e| e == ext))
    }

    /// Czy ścieżka ma wyjątek od podanej kontroli.
    pub fn excepted(&self, id: &str, path: &str) -> bool {
        self.exceptions.get(id).is_some_and(|list| list.iter().any(|pattern| matches_prefix(path, pattern)))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn config() -> Config {
        Config::parse(include_str!("../config.json")).expect("config.json")
    }

    #[test]
    fn reads_project_config() {
        let config = config();
        assert_eq!(config.manifest.id, "yoink@nightbossman");
        assert!(config.manifest.allowed_permissions.iter().any(|p| p == "<all_urls>"));
    }

    #[test]
    fn recognises_text_files() {
        let config = config();
        assert!(config.is_text("src/a.ts"));
        assert!(config.is_text(".githooks/pre-commit"));
        assert!(config.is_text("LICENSE"));
        assert!(!config.is_text("docs/wzorce/matowka.webp"));
    }

    #[test]
    fn applies_exceptions_by_prefix() {
        let config = config();
        assert!(config.excepted("ST-24", "docs/szablony/KATEGORIA.md"));
        assert!(!config.excepted("ST-24", "docs/STATUS.md"));
        assert!(!config.excepted("ST-99", "docs/STATUS.md"));
    }

    #[test]
    fn rejects_missing_fields() {
        assert!(Config::parse("{}").is_err());
    }
}
