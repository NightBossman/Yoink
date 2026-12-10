//! Program repo-guard: zbiera pliki z kopii roboczej albo z indeksu gita (--staged), uruchamia kontrole ST-NN
//! i wypisuje naruszenia; kod wyjścia 1 znaczy co najmniej jedno naruszenie, a 2 błąd uruchomienia. Zasady: ST-02.
use repo_guard::checks::{self, Context};
use repo_guard::config::{CONFIG_PATH, Config};
use repo_guard::repo;
use repo_guard::text::file_name;
use std::process::ExitCode;
use std::time::Instant;

/// Prywatne słowa z komputera, które skrypt uruchamiający podaje po jednym w linii (ST-22).
const PRIVATE_ENV: &str = "REPO_GUARD_PRIVATE";

fn run(staged: bool) -> Result<(usize, usize), String> {
    repo::enter_root()?;
    let config_text = if staged {
        repo::staged_text(CONFIG_PATH)?
    } else {
        std::fs::read_to_string(CONFIG_PATH).map_err(|e| format!("nie udało się odczytać {CONFIG_PATH}: {e}"))?
    };
    let config = Config::parse(&config_text)?;
    let repo = if staged { repo::load_staged(&config)? } else { repo::load_worktree(&config)? };
    let private: Vec<String> = std::env::var(PRIVATE_ENV)
        .unwrap_or_default()
        .lines()
        .map(str::trim)
        .filter(|word| word.chars().count() >= 4)
        .map(str::to_string)
        .collect();
    let has_updates = repo.entries.iter().any(|e| file_name(&e.path) == "updates.json");
    let tags = if has_updates { repo::tags()? } else { Vec::new() };
    let ctx = Context { repo: &repo, config: &config, private_words: &private, tags: &tags };
    let violations = checks::run(&ctx);
    for violation in &violations {
        println!("{violation}");
    }
    Ok((violations.len(), repo.entries.len()))
}

fn main() -> ExitCode {
    let started = Instant::now();
    let args: Vec<String> = std::env::args().skip(1).collect();
    let staged = match args.as_slice() {
        [] => false,
        [flag] if flag == "--staged" => true,
        _ => {
            eprintln!("Użycie: repo-guard [--staged]");
            return ExitCode::from(2);
        }
    };
    let mode = if staged { "indeks" } else { "kopia robocza" };
    match run(staged) {
        Ok((0, files)) => {
            let seconds = format!("{:.2}", started.elapsed().as_secs_f64()).replace('.', ",");
            println!("repo-guard OK ({mode}, plików: {files}, {seconds} s)");
            ExitCode::SUCCESS
        }
        Ok((count, _)) => {
            println!("repo-guard: liczba naruszeń: {count} ({mode}). Strażnik niczego nie poprawia: napraw przyczyny.");
            ExitCode::from(1)
        }
        Err(error) => {
            eprintln!("repo-guard: {error}");
            ExitCode::from(2)
        }
    }
}
