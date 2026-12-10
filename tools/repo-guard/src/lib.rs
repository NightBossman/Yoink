//! Biblioteka strażnika repo Yoinka: wczytanie plików i konfiguracji, rozpoznawanie komentarzy i kontrole ST-NN.
//! Program `repo-guard` z main.rs tylko ją uruchamia, a testy sprawdzają każdą kontrolę osobno. Zasady: ZASADY-STRAZNIK.
pub mod checks;
pub mod comments;
pub mod config;
pub mod repo;
pub mod text;
