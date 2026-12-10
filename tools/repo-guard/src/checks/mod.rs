//! Kontrole strażnika repo: każda dopisuje naruszenia z identyfikatorem ST-NN, a wyjątki z konfiguracji
//! (przedrostki ścieżek przy identyfikatorze kontroli) odsiewa się na końcu, w jednym miejscu.
mod code;
mod docs;
mod files;
mod privacy;
mod project;

use crate::config::Config;
use crate::repo::Repo;
use std::fmt;

pub struct Violation {
    pub id: &'static str,
    pub path: String,
    pub line: Option<usize>,
    pub message: String,
}

impl Violation {
    pub fn new(id: &'static str, path: &str, line: Option<usize>, message: impl Into<String>) -> Violation {
        Violation { id, path: path.to_string(), line, message: message.into() }
    }
}

impl fmt::Display for Violation {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self.line {
            Some(line) => write!(f, "{} {}:{}: {}", self.id, self.path, line, self.message),
            None => write!(f, "{} {}: {}", self.id, self.path, self.message),
        }
    }
}

pub struct Context<'a> {
    pub repo: &'a Repo,
    pub config: &'a Config,
    /// Prywatne słowa z komputera (nazwa komputera, nazwa sieci), których nie wolno zapisać w repo (ST-22).
    pub private_words: &'a [String],
    pub tags: &'a [String],
}

pub fn run(ctx: &Context) -> Vec<Violation> {
    let mut out = Vec::new();
    files::check(ctx, &mut out);
    code::check(ctx, &mut out);
    docs::check(ctx, &mut out);
    privacy::check(ctx, &mut out);
    project::check(ctx, &mut out);
    out.retain(|v| !ctx.config.excepted(v.id, &v.path));
    out.sort_by(|a, b| (a.path.as_str(), a.line, a.id).cmp(&(b.path.as_str(), b.line, b.id)));
    out
}

#[cfg(test)]
pub(crate) mod testing {
    use super::{Context, Violation};
    use crate::config::Config;
    use crate::repo::Repo;

    pub type Check = fn(&Context, &mut Vec<Violation>);

    pub fn config() -> Config {
        Config::parse(include_str!("../../config.json")).expect("config.json")
    }

    /// Uruchamia jedną kontrolę na plikach o podanej treści i zwraca naruszenia w postaci wypisywanej przez program.
    pub fn run_with(check: Check, files: &[(&str, &str)], private: &[&str], tags: &[&str]) -> Vec<String> {
        let repo = Repo::from_files(files);
        let config = config();
        let private: Vec<String> = private.iter().map(|w| w.to_string()).collect();
        let tags: Vec<String> = tags.iter().map(|t| t.to_string()).collect();
        let ctx = Context { repo: &repo, config: &config, private_words: &private, tags: &tags };
        let mut out = Vec::new();
        check(&ctx, &mut out);
        out.retain(|v| !config.excepted(v.id, &v.path));
        out.iter().map(|v| v.to_string()).collect()
    }

    pub fn run(check: Check, files: &[(&str, &str)]) -> Vec<String> {
        run_with(check, files, &[], &[])
    }
}
