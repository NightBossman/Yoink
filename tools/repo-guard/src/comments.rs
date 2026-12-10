//! Rozpoznaje komentarze w plikach .ts, .js, .mjs, .cjs, .css, .rs i .svelte prostym tokenizerem, który zna napisy,
//! szablony tekstowe, wyrażenia regularne, napisy surowe Rusta i zagnieżdżone komentarze blokowe (D-0043).
//! Wynik to komentarze z liniami początku i końca oraz linie treści bez znaczników, gotowe do liczenia.
use crate::text::extension;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Lang {
    Js,
    Css,
    Rust,
    Svelte,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    Line,
    Block,
    Html,
}

/// Część pliku: kod (skrypt albo Rust), style (CSS) albo znaczniki komponentu Svelte.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Region {
    Code,
    Style,
    Markup,
}

#[derive(Debug)]
pub struct Comment<'a> {
    pub kind: Kind,
    pub region: Region,
    pub start: usize,
    pub end: usize,
    /// Przed komentarzem w jego linii są tylko białe znaki.
    pub own_line: bool,
    pub text: &'a str,
}

impl Comment<'_> {
    /// Linie treści z numerami; pierwsza i ostatnia linia z samym znacznikiem odpadają, puste linie w środku zostają.
    pub fn lines(&self) -> Vec<(usize, &str)> {
        if self.kind == Kind::Line {
            let content = self.text.trim_start_matches('/');
            return vec![(self.start, content.strip_prefix('!').unwrap_or(content).trim())];
        }
        let (open, close) = if self.kind == Kind::Html { ("<!--", "-->") } else { ("/*", "*/") };
        let inner = self.text.strip_prefix(open).unwrap_or(self.text);
        let inner = inner.strip_suffix(close).unwrap_or(inner);
        let mut lines: Vec<(usize, &str)> = inner
            .split('\n')
            .enumerate()
            .map(|(n, line)| {
                let line = line.trim();
                let line = if self.kind == Kind::Block { line.trim_start_matches(['*', '!']).trim() } else { line };
                (self.start + n, line)
            })
            .collect();
        if self.kind == Kind::Html
            && let Some(first) = lines.first_mut()
        {
            first.1 = first.1.strip_prefix("@component").unwrap_or(first.1).trim();
        }
        if lines.first().is_some_and(|(_, l)| l.is_empty()) {
            lines.remove(0);
        }
        if lines.last().is_some_and(|(_, l)| l.is_empty()) {
            lines.pop();
        }
        lines
    }
}

pub fn lang_of(path: &str) -> Option<Lang> {
    match extension(path)? {
        "ts" | "js" | "mjs" | "cjs" => Some(Lang::Js),
        "css" => Some(Lang::Css),
        "rs" => Some(Lang::Rust),
        "svelte" => Some(Lang::Svelte),
        _ => None,
    }
}

struct Span {
    start: usize,
    end: usize,
    kind: Kind,
    region: Region,
}

/// Wszystkie komentarze pliku w kolejności występowania.
pub fn comments(src: &str, lang: Lang) -> Vec<Comment<'_>> {
    let b = src.as_bytes();
    let mut spans = Vec::new();
    match lang {
        Lang::Js => js(b, 0, b.len(), &mut spans),
        Lang::Css => css(b, 0, b.len(), &mut spans),
        Lang::Rust => rust(b, &mut spans),
        Lang::Svelte => svelte(b, &mut spans),
    }
    let mut line = 1;
    let mut pos = 0;
    spans
        .into_iter()
        .map(|s| {
            line += newlines(&b[pos..s.start]);
            pos = s.start;
            let line_start = b[..s.start].iter().rposition(|&c| c == b'\n').map_or(0, |p| p + 1);
            Comment {
                kind: s.kind,
                region: s.region,
                start: line,
                end: line + newlines(&b[s.start..s.end]),
                own_line: b[line_start..s.start].iter().all(u8::is_ascii_whitespace),
                text: &src[s.start..s.end],
            }
        })
        .collect()
}

/// Bloki komentarzy: kolejne komentarze liniowe w osobnych liniach, a w CSS także kolejne jednoliniowe komentarze blokowe.
pub fn groups<'a, 'b>(list: &'b [Comment<'a>]) -> Vec<&'b [Comment<'a>]> {
    let mut result: Vec<&'b [Comment<'a>]> = Vec::new();
    let mut from = 0;
    for i in 1..=list.len() {
        let joins = i < list.len() && {
            let (prev, cur) = (&list[i - 1], &list[i]);
            let single_css = cur.region == Region::Style && cur.start == cur.end && prev.start == prev.end;
            prev.own_line
                && cur.own_line
                && prev.region == cur.region
                && cur.start == prev.end + 1
                && prev.kind == cur.kind
                && (cur.kind == Kind::Line || (cur.kind == Kind::Block && single_css))
        };
        if !joins {
            result.push(&list[from..i]);
            from = i;
        }
    }
    result
}

fn newlines(b: &[u8]) -> usize {
    b.iter().filter(|&&c| c == b'\n').count()
}

fn find(b: &[u8], from: usize, to: usize, pattern: &[u8]) -> Option<usize> {
    if from >= to || to - from < pattern.len() {
        return None;
    }
    b[from..to].windows(pattern.len()).position(|w| w == pattern).map(|p| p + from)
}

fn is_ident(c: u8) -> bool {
    c.is_ascii_alphanumeric() || c == b'_' || c == b'$' || c >= 0x80
}

fn skip_quoted(b: &[u8], start: usize, to: usize) -> usize {
    let quote = b[start];
    let mut i = start + 1;
    while i < to {
        match b[i] {
            b'\\' => i += 2,
            b'\n' => return i,
            c if c == quote => return i + 1,
            _ => i += 1,
        }
    }
    to
}

/// Słowa, po których ukośnik zaczyna wyrażenie regularne, a nie dzielenie.
const REGEX_AFTER: &[&[u8]] = &[
    b"return",
    b"typeof",
    b"instanceof",
    b"in",
    b"of",
    b"new",
    b"delete",
    b"void",
    b"throw",
    b"case",
    b"do",
    b"else",
    b"yield",
    b"await",
    b"extends",
];

fn template(b: &[u8], mut i: usize, to: usize) -> (usize, bool) {
    while i < to {
        match b[i] {
            b'\\' => i += 2,
            b'`' => return (i + 1, false),
            b'$' if i + 1 < to && b[i + 1] == b'{' => return (i + 2, true),
            _ => i += 1,
        }
    }
    (to, false)
}

fn regex(b: &[u8], start: usize, to: usize) -> Option<usize> {
    let mut i = start + 1;
    let mut class = false;
    while i < to {
        match b[i] {
            b'\\' => i += 2,
            b'\n' => return None,
            b'[' => {
                class = true;
                i += 1;
            }
            b']' => {
                class = false;
                i += 1;
            }
            b'/' if !class => {
                i += 1;
                while i < to && b[i].is_ascii_alphabetic() {
                    i += 1;
                }
                return Some(i);
            }
            _ => i += 1,
        }
    }
    None
}

fn js(b: &[u8], from: usize, to: usize, out: &mut Vec<Span>) {
    let region = Region::Code;
    let mut i = from;
    let mut regex_ok = true;
    let mut depth = 0usize;
    let mut templates: Vec<usize> = Vec::new();
    while i < to {
        let c = b[i];
        let next = if i + 1 < to { b[i + 1] } else { 0 };
        if c == b'/' && next == b'/' {
            let start = i;
            while i < to && b[i] != b'\n' {
                i += 1;
            }
            out.push(Span { start, end: i, kind: Kind::Line, region });
        } else if c == b'/' && next == b'*' {
            let start = i;
            i = find(b, i + 2, to, b"*/").map_or(to, |p| p + 2);
            out.push(Span { start, end: i, kind: Kind::Block, region });
        } else if c == b'\'' || c == b'"' {
            i = skip_quoted(b, i, to);
            regex_ok = false;
        } else if c == b'`' || (c == b'}' && templates.last() == Some(&depth)) {
            if c == b'}' {
                templates.pop();
                depth -= 1;
            }
            let (j, opened) = template(b, i + 1, to);
            i = j;
            regex_ok = opened;
            if opened {
                depth += 1;
                templates.push(depth);
            }
        } else if c == b'/' {
            match regex(b, i, to).filter(|_| regex_ok) {
                Some(j) => {
                    i = j;
                    regex_ok = false;
                }
                None => {
                    i += 1;
                    regex_ok = true;
                }
            }
        } else if is_ident(c) {
            let start = i;
            while i < to && is_ident(b[i]) {
                i += 1;
            }
            regex_ok = REGEX_AFTER.contains(&&b[start..i]);
        } else {
            match c {
                b'{' => depth += 1,
                b'}' => depth = depth.saturating_sub(1),
                _ => {}
            }
            if !c.is_ascii_whitespace() {
                regex_ok = !matches!(c, b')' | b']');
            }
            i += 1;
        }
    }
}

fn css(b: &[u8], from: usize, to: usize, out: &mut Vec<Span>) {
    let mut i = from;
    while i < to {
        if b[i] == b'/' && i + 1 < to && b[i + 1] == b'*' {
            let start = i;
            i = find(b, i + 2, to, b"*/").map_or(to, |p| p + 2);
            out.push(Span { start, end: i, kind: Kind::Block, region: Region::Style });
        } else if b[i] == b'\'' || b[i] == b'"' {
            i = skip_quoted(b, i, to);
        } else {
            i += 1;
        }
    }
}

fn rust_string(b: &[u8], mut i: usize) -> usize {
    while i < b.len() {
        match b[i] {
            b'\\' => i += 2,
            b'"' => return i + 1,
            _ => i += 1,
        }
    }
    b.len()
}

/// Napis surowy `r#"…"#`; bez cudzysłowu po krzyżykach to surowy identyfikator `r#type`.
fn raw_string(b: &[u8], i: usize) -> usize {
    let hashes = b[i..].iter().take_while(|&&c| c == b'#').count();
    if b.get(i + hashes) != Some(&b'"') {
        return i;
    }
    let mut close = vec![b'"'];
    close.extend(std::iter::repeat_n(b'#', hashes));
    find(b, i + hashes + 1, b.len(), &close).map_or(b.len(), |p| p + close.len())
}

/// Znak `'a'` albo `'\n'`; w przeciwnym razie apostrof zaczyna czas życia (`'a`) albo etykietę.
fn rust_quote(b: &[u8], i: usize) -> usize {
    if b.get(i + 1) == Some(&b'\\') {
        let mut j = i + 3;
        while j < b.len() && b[j] != b'\'' && b[j] != b'\n' {
            j += 1;
        }
        return (j + 1).min(b.len());
    }
    if let Some(&first) = b.get(i + 1) {
        let len = match first {
            0xF0..=0xFF => 4,
            0xE0..=0xEF => 3,
            0xC0..=0xDF => 2,
            _ => 1,
        };
        if b.get(i + 1 + len) == Some(&b'\'') {
            return i + 2 + len;
        }
    }
    i + 1
}

fn rust(b: &[u8], out: &mut Vec<Span>) {
    let region = Region::Code;
    let to = b.len();
    let mut i = 0;
    while i < to {
        let c = b[i];
        let next = if i + 1 < to { b[i + 1] } else { 0 };
        if c == b'/' && next == b'/' {
            let start = i;
            while i < to && b[i] != b'\n' {
                i += 1;
            }
            out.push(Span { start, end: i, kind: Kind::Line, region });
        } else if c == b'/' && next == b'*' {
            let start = i;
            let mut depth = 0;
            while i < to {
                if b[i..].starts_with(b"/*") {
                    depth += 1;
                    i += 2;
                } else if b[i..].starts_with(b"*/") {
                    depth -= 1;
                    i += 2;
                    if depth == 0 {
                        break;
                    }
                } else {
                    i += 1;
                }
            }
            out.push(Span { start, end: i.min(to), kind: Kind::Block, region });
        } else if c == b'"' {
            i = rust_string(b, i + 1);
        } else if c == b'\'' {
            i = rust_quote(b, i);
        } else if is_ident(c) {
            let start = i;
            while i < to && is_ident(b[i]) {
                i += 1;
            }
            let word = &b[start..i];
            if i < to && matches!(word, b"r" | b"br" | b"cr") && (b[i] == b'"' || b[i] == b'#') {
                i = raw_string(b, i);
            } else if i < to && matches!(word, b"b" | b"c") && b[i] == b'"' {
                i = rust_string(b, i + 1);
            }
        } else {
            i += 1;
        }
    }
}

fn tag_at(b: &[u8], i: usize, name: &[u8]) -> bool {
    let end = i + 1 + name.len();
    end < b.len()
        && b[i + 1..end].eq_ignore_ascii_case(name)
        && (b[end].is_ascii_whitespace() || b[end] == b'>' || b[end] == b'/')
}

fn find_ci(b: &[u8], from: usize, pattern: &[u8]) -> Option<usize> {
    if from >= b.len() || b.len() - from < pattern.len() {
        return None;
    }
    b[from..].windows(pattern.len()).position(|w| w.eq_ignore_ascii_case(pattern)).map(|p| p + from)
}

fn svelte(b: &[u8], out: &mut Vec<Span>) {
    let to = b.len();
    let mut i = 0;
    while i < to {
        if b[i] != b'<' {
            i += 1;
        } else if b[i..].starts_with(b"<!--") {
            let start = i;
            i = find(b, i + 4, to, b"-->").map_or(to, |p| p + 3);
            out.push(Span { start, end: i, kind: Kind::Html, region: Region::Markup });
        } else if tag_at(b, i, b"script") || tag_at(b, i, b"style") {
            let script = tag_at(b, i, b"script");
            let body = find(b, i, to, b">").map_or(to, |p| p + 1);
            let closing: &[u8] = if script { b"</script" } else { b"</style" };
            let close = find_ci(b, body, closing).unwrap_or(to);
            if script {
                js(b, body, close, out);
            } else {
                css(b, body, close, out);
            }
            i = find(b, close, to, b">").map_or(to, |p| p + 1);
        } else {
            i += 1;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn texts(src: &str, lang: Lang) -> Vec<String> {
        comments(src, lang).iter().map(|c| c.text.to_string()).collect()
    }

    #[test]
    fn js_ignores_comment_markers_in_strings_templates_and_regexes() {
        let src = "const a = 'http://x'; // jeden\nconst b = `/* ${'//'} */`;\nconst c = /\\/\\/[/]/g; /* dwa */\n";
        assert_eq!(texts(src, Lang::Js), vec!["// jeden", "/* dwa */"]);
    }

    #[test]
    fn js_tells_division_from_regex() {
        let src = "const x = a / b / c; // podział\nreturn /x/.test(y); // regex\n";
        assert_eq!(texts(src, Lang::Js), vec!["// podział", "// regex"]);
    }

    #[test]
    fn js_handles_nested_template_expressions() {
        let src = "const t = `a ${f({ k: `b ${c}` })} // nie`; // tak\n";
        assert_eq!(texts(src, Lang::Js), vec!["// tak"]);
    }

    #[test]
    fn rust_handles_raw_strings_chars_lifetimes_and_nesting() {
        let src =
            "fn f<'a>(x: &'a str) -> char { let s = r#\"// nie\"#; let q = '\"'; '/' } /* a /* b */ c */\n// tak\n";
        assert_eq!(texts(src, Lang::Rust), vec!["/* a /* b */ c */", "// tak"]);
    }

    #[test]
    fn css_ignores_markers_in_strings() {
        let src = "a { content: \"/* nie */\"; background: url(http://x); } /* tak */";
        assert_eq!(texts(src, Lang::Css), vec!["/* tak */"]);
    }

    #[test]
    fn svelte_splits_markup_script_and_style() {
        let src = "<!-- @component Opis. -->\n<script lang=\"ts\">\n  // skrypt\n</script>\n<p>{'<!-- nie -->'}</p>\n<style>\n  /* styl */\n</style>\n";
        let list = comments(src, Lang::Svelte);
        let regions: Vec<Region> = list.iter().map(|c| c.region).collect();
        assert_eq!(regions[..3], [Region::Markup, Region::Code, Region::Markup]);
        assert_eq!(list.last().map(|c| (c.region, c.start)), Some((Region::Style, 7)));
    }

    #[test]
    fn lines_drop_marker_only_lines() {
        let src = "/**\n * Pierwsza.\n *\n * Druga.\n */\n";
        let list = comments(src, Lang::Js);
        assert_eq!(list[0].lines(), vec![(2, "Pierwsza."), (3, ""), (4, "Druga.")]);
    }

    #[test]
    fn groups_join_consecutive_line_comments_only() {
        let src = "// a\n// b\nx(); // c\n/* d */\n/* e */\n";
        let list = comments(src, Lang::Js);
        let sizes: Vec<usize> = groups(&list).iter().map(|g| g.len()).collect();
        assert_eq!(sizes, vec![2, 1, 1, 1]);
    }

    #[test]
    fn groups_join_single_line_css_comments() {
        let src = "/* a */\n/* b */\n:root {}\n/* c\n d */\n";
        let list = comments(src, Lang::Css);
        let sizes: Vec<usize> = groups(&list).iter().map(|g| g.len()).collect();
        assert_eq!(sizes, vec![2, 1]);
    }
}
