//! Kontrole całego projektu: ST-21 (zgodne wersje w package.json, CHANGELOG.md, manifeście i updates.json),
//! ST-23 (wpisy w AUTORZY.md dla grafik, fontów i słownika z zewnątrz) i ST-28 (pilnowane pola manifestu).
use super::{Context, Violation};
use crate::text::{extension, file_name, line_of_str};
use serde_json::Value;

const ASSETS: &[&str] =
    &["png", "jpg", "jpeg", "webp", "gif", "svg", "ico", "avif", "bmp", "woff", "woff2", "ttf", "otf", "eot"];
const RESERVED: &str = "zmiana to sprawa zastrzeżona dla właściciela";

pub fn check(ctx: &Context, out: &mut Vec<Violation>) {
    versions(ctx, out);
    assets(ctx, out);
    manifest(ctx, out);
}

fn semver(text: &str) -> Option<(u64, u64, u64)> {
    let mut parts = text.split('.').map(|p| p.parse::<u64>().ok());
    let version = (parts.next()??, parts.next()??, parts.next()??);
    parts.next().is_none().then_some(version)
}

fn json(ctx: &Context, path: &str, id: &'static str, out: &mut Vec<Violation>) -> Option<Value> {
    let text = ctx.repo.text(path)?;
    serde_json::from_str(text)
        .map_err(|e| {
            out.push(Violation::new(id, path, Some(e.line()), format!("plik nie jest poprawnym JSON-em: {e}")))
        })
        .ok()
}

fn versions(ctx: &Context, out: &mut Vec<Violation>) {
    let Some(package) = json(ctx, "package.json", "ST-21", out) else { return };
    let Some(version) = package["version"].as_str().filter(|v| semver(v).is_some()) else {
        out.push(Violation::new("ST-21", "package.json", None, "brak poprawnego pola version"));
        return;
    };
    if let Some(log) = ctx.repo.text("CHANGELOG.md") {
        let latest =
            log.lines().filter_map(|l| l.strip_prefix("## ")?.split_whitespace().next()).find(|v| semver(v).is_some());
        match latest {
            Some(latest) if latest != version => {
                let message = format!("wersja {version} różni się od najnowszego wydania w CHANGELOG.md ({latest})");
                out.push(Violation::new("ST-21", "package.json", None, message));
            }
            None => out.push(Violation::new("ST-21", "CHANGELOG.md", None, "brak wydania z numerem wersji")),
            _ => {}
        }
    }
    let manifest_path = ctx.config.manifest.path.as_str();
    if let Some(own) = ctx.repo.text(manifest_path).and_then(|t| serde_json::from_str::<Value>(t).ok())
        && let Some(own) = own["version"].as_str().filter(|v| *v != version)
    {
        let message = format!(
            "wersja w manifeście ({own}) różni się od package.json ({version}): build bierze ją z package.json"
        );
        out.push(Violation::new("ST-21", manifest_path, None, message));
    }
    let update_files: Vec<String> =
        ctx.repo.entries.iter().filter(|e| file_name(&e.path) == "updates.json").map(|e| e.path.clone()).collect();
    for path in update_files {
        let Some(updates) = json(ctx, &path, "ST-21", out) else { continue };
        let listed = updates["addons"].as_object().into_iter().flat_map(|addons| addons.values());
        let newest = listed
            .flat_map(|addon| addon["updates"].as_array().cloned().unwrap_or_default())
            .filter_map(|update| update["version"].as_str().map(str::to_string))
            .filter_map(|v| semver(&v).map(|parsed| (parsed, v)))
            .max();
        let Some((parsed, newest)) = newest else { continue };
        if Some(parsed) > semver(version) {
            let message = format!("najnowsza wersja ({newest}) jest wyższa niż w package.json ({version})");
            out.push(Violation::new("ST-21", &path, None, message));
        }
        if !ctx.tags.iter().any(|t| *t == format!("v{newest}")) {
            out.push(Violation::new("ST-21", &path, None, format!("wersja {newest} nie ma tagu wydania v{newest}")));
        }
    }
}

fn assets(ctx: &Context, out: &mut Vec<Violation>) {
    let authors = ctx.repo.text("AUTORZY.md").unwrap_or("");
    for entry in &ctx.repo.entries {
        let path = entry.path.as_str();
        let asset = extension(path).is_some_and(|ext| ASSETS.contains(&ext.to_ascii_lowercase().as_str()));
        if asset && !authors.contains(path) && !authors.contains(file_name(path)) {
            let message = "zasób z zewnątrz bez wpisu w AUTORZY.md; zasób zrobiony w projekcie dostaje wyjątek ST-23 w konfiguracji strażnika";
            out.push(Violation::new("ST-23", path, None, message));
        }
        let dictionary = ctx.config.dictionary_files.iter().any(|prefix| path.starts_with(prefix.as_str()));
        if dictionary && !authors.contains("PoliMorf") {
            out.push(Violation::new("ST-23", path, None, "słownik odmian bez wpisu PoliMorfu w AUTORZY.md"));
        }
    }
}

fn manifest(ctx: &Context, out: &mut Vec<Violation>) {
    let expected = &ctx.config.manifest;
    let path = expected.path.as_str();
    let Some(text) = ctx.repo.text(path) else {
        out.push(Violation::new("ST-28", path, None, "brak źródłowego manifestu dodatku"));
        return;
    };
    let Some(root) = json(ctx, path, "ST-28", out) else { return };
    let gecko = &root["browser_specific_settings"]["gecko"];
    let mut exact = |value: &Value, wanted: &str, what: &str, reserved: bool| {
        if value.as_str() != Some(wanted) {
            let found = value.as_str().map_or_else(|| "brak".to_string(), |v| format!("„{v}”"));
            let tail = if reserved {
                format!("; {RESERVED}")
            } else {
                " razem z wpisem w DECYZJACH i konfiguracją strażnika".to_string()
            };
            let message = format!("{what}: {found}, a ma być „{wanted}”{tail}");
            let line = value.as_str().and_then(|v| line_of_str(text, &format!("\"{v}\"")));
            out.push(Violation::new("ST-28", path, line, message));
        }
    };
    exact(&gecko["id"], &expected.id, "identyfikator dodatku", true);
    exact(&gecko["update_url"], &expected.update_url, "adres aktualizacji", true);
    exact(&root["action"]["default_area"], &expected.default_area, "miejsce przycisku (action.default_area)", true);
    exact(&gecko["strict_min_version"], &expected.strict_min_version, "minimalna wersja Firefoksa", false);
    let collection = &gecko["data_collection_permissions"];
    let required: Vec<&str> =
        collection["required"].as_array().into_iter().flatten().filter_map(Value::as_str).collect();
    let optional = collection["optional"].as_array().is_some_and(|list| !list.is_empty());
    if required != [expected.data_collection.as_str()] || optional {
        let message =
            format!("deklaracja zbierania danych musi być dokładnie „{}”; {RESERVED}", expected.data_collection);
        out.push(Violation::new("ST-28", path, line_of_str(text, "data_collection_permissions"), message));
    }
    for key in ["permissions", "host_permissions", "optional_permissions", "optional_host_permissions"] {
        for permission in root[key].as_array().into_iter().flatten().filter_map(Value::as_str) {
            if !expected.allowed_permissions.iter().any(|p| p == permission) {
                let message = format!("uprawnienie „{permission}” ({key}) spoza listy z KONCEPCJI; {RESERVED}");
                out.push(Violation::new("ST-28", path, line_of_str(text, &format!("\"{permission}\"")), message));
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::super::testing::{run, run_with};
    use super::*;

    const MANIFEST: &str = include_str!("../../../../src/manifest.json");

    #[test]
    fn project_manifest_passes() {
        assert!(run(manifest, &[("src/manifest.json", MANIFEST)]).is_empty());
    }

    #[test]
    fn reports_changed_reserved_fields_and_extra_permissions() {
        let changed = MANIFEST
            .replace("\"downloads\"]", "\"downloads\", \"history\"]")
            .replace("yoink@nightbossman", "inny@nightbossman")
            .replace("\"navbar\"", "\"menupanel\"")
            .replace("\"140.0\"", "\"142.0\"")
            .replace("[\"none\"]", "[\"locationInfo\"]");
        let result = run(manifest, &[("src/manifest.json", changed.as_str())]);
        let lines: Vec<&str> = result.iter().map(|v| v.split(": ").nth(1).unwrap_or("")).collect();
        assert_eq!(
            lines,
            [
                "identyfikator dodatku",
                "miejsce przycisku (action.default_area)",
                "minimalna wersja Firefoksa",
                "deklaracja zbierania danych musi być dokładnie „none”; zmiana to sprawa zastrzeżona dla właściciela",
                "uprawnienie „history” (permissions) spoza listy z KONCEPCJI; zmiana to sprawa zastrzeżona dla właściciela"
            ]
        );
        assert!(result[4].starts_with("ST-28 src/manifest.json:7:"));
    }

    #[test]
    fn versions_must_agree() {
        let package = "{\"version\": \"0.2.0\"}";
        let log = "# Kronika\n\n## 0.1.0 – 2026-12-10\n";
        let updates = "{\"addons\": {\"yoink@nightbossman\": {\"updates\": [{\"version\": \"0.3.0\"}]}}}";
        let files = [("package.json", package), ("CHANGELOG.md", log), ("site/updates.json", updates)];
        assert_eq!(
            run_with(versions, &files, &[], &["v0.1.0"]),
            vec![
                "ST-21 package.json: wersja 0.2.0 różni się od najnowszego wydania w CHANGELOG.md (0.1.0)",
                "ST-21 site/updates.json: najnowsza wersja (0.3.0) jest wyższa niż w package.json (0.2.0)",
                "ST-21 site/updates.json: wersja 0.3.0 nie ma tagu wydania v0.3.0",
            ]
        );
    }

    #[test]
    fn external_assets_need_authors_entry() {
        let authors = "| `src/ikony/strzalka.svg` | Ktoś | https://example.org | MIT | brak |\n";
        let files = [
            ("AUTORZY.md", authors),
            ("src/ikony/strzalka.svg", "<svg/>"),
            ("src/ikony/obca.png", ""),
            ("src/icons/icon.svg", "<svg/>"),
        ];
        assert_eq!(run(assets, &files).len(), 1);
        assert!(run(assets, &files)[0].starts_with("ST-23 src/ikony/obca.png:"));
    }
}
