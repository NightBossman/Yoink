// Reguła ESLinta pilnująca komentarzy (AGENTS, „Komentarze”; ST-10, ST-26, ST-27): blok ma najwyżej 3 linie treści,
// opis pliku na jego początku najwyżej 6, a zakomentowany kod jest zakazany. Kodem jest tekst, który parser TypeScriptu
// przyjmuje i w którym jest deklaracja, instrukcja sterująca, przypisanie albo wywołanie; proza się nie parsuje.
import ts from 'typescript-eslint';

const LIMIT = 3;
const HEADER_LIMIT = 6;

/** Komentarze sterujące narzędziami, a nie opisujące kod: nie są ani prozą do liczenia, ani kodem. */
const DIRECTIVE =
  /^\s*(eslint|global\s|globals\s|exported\s|@ts-|prettier-ignore|oxfmt-ignore|svelte-ignore|#(end)?region|@vite-ignore|@__PURE__|\/\s*<reference)/;

/** Szybkie odsianie tekstów, w których nie ma śladu składni kodu, zanim w ruch pójdzie parser. */
const CODE_HINT = /[;{}()=]|\w(\+\+|--)(\s|$)|^\s*(return|import|export|const|let|var|throw|await)\b/m;

/** Znacznik albo blok Svelte w komentarzu HTML, np. `<p class="x">` albo `{#if …}`. */
const MARKUP =
  /<\/?[A-Za-z][\w.:-]*(\s[^<>]*)?\/?>|\{[#/:@](if|each|await|key|html|const|render|snippet|else|then|catch|debug)\b/;

const STRONG_STATEMENTS = new Set([
  'VariableDeclaration',
  'FunctionDeclaration',
  'ClassDeclaration',
  'ImportDeclaration',
  'ExportNamedDeclaration',
  'ExportDefaultDeclaration',
  'ExportAllDeclaration',
  'ReturnStatement',
  'IfStatement',
  'ForStatement',
  'ForInStatement',
  'ForOfStatement',
  'WhileStatement',
  'DoWhileStatement',
  'SwitchStatement',
  'TryStatement',
  'ThrowStatement',
  'TSTypeAliasDeclaration',
  'TSInterfaceDeclaration',
  'TSEnumDeclaration',
]);

const STRONG_EXPRESSIONS = new Set([
  'AssignmentExpression',
  'UpdateExpression',
  'AwaitExpression',
  'NewExpression',
  'ArrowFunctionExpression',
]);

/** Wywołanie jest kodem, gdy woła metodę, nie ma argumentów albo kończy się średnikiem; „Wyjątek (WD-09)” nim nie jest. */
function isStrong(statement, text) {
  if (STRONG_STATEMENTS.has(statement.type)) return true;
  if (statement.type !== 'ExpressionStatement') return false;
  const expression =
    statement.expression.type === 'ChainExpression' ? statement.expression.expression : statement.expression;
  if (STRONG_EXPRESSIONS.has(expression.type)) return true;
  if (expression.type !== 'CallExpression') return false;
  const source = text.slice(statement.range[0], statement.range[1]);
  return expression.callee.type === 'MemberExpression' || expression.arguments.length === 0 || source.endsWith(';');
}

function parsesAsCode(text) {
  if (!CODE_HINT.test(text)) return false;
  try {
    const { ast } = ts.parser.parseForESLint(text, { ecmaVersion: 'latest', sourceType: 'module' });
    return ast.body.some((statement) => isStrong(statement, text));
  } catch {
    return false;
  }
}

/** Najpierw cały blok (kod na kilka linii), potem linia po linii (pojedyncza linia kodu wśród prozy). */
function looksLikeCode(lines) {
  const filled = lines.filter((line) => line.trim() !== '');
  return parsesAsCode(filled.join('\n')) || (filled.length > 1 && filled.some((line) => parsesAsCode(line)));
}

const contentLines = (lines) => lines.filter((line) => line.trim() !== '').length;

/** Treść linii komentarza blokowego bez znaczników `/*`, `*` i `*\/`. */
const blockLines = (value) => value.split('\n').map((line) => line.replace(/^\s*\*+/, ''));

/** Treść komentarza HTML bez znaczników; `@component` na początku to znacznik, a nie treść. */
const htmlLines = (value) => value.replace(/^\s*@component/, '').split('\n');

export default {
  meta: {
    type: 'suggestion',
    docs: { description: 'Limit linii w komentarzu i zakaz zakomentowanego kodu (AGENTS, „Komentarze”).' },
    schema: [],
    messages: {
      tooLong:
        'Komentarz ma za dużo linii treści: {{count}}, a limit to {{limit}}. Dłuższe wyjaśnienie należy do dziennika albo HACZYKÓW (AGENTS, „Komentarze”, {{rule}}).',
      commentedCode: 'Zakomentowany kod: usuń go, poprzednia wersja zostaje w historii gita (AGENTS, „Komentarze”).',
    },
  },
  create(context) {
    const { sourceCode } = context;
    const isSvelte = context.filename.endsWith('.svelte');

    function check(loc, lines, { header, code }) {
      const limit = header ? HEADER_LIMIT : LIMIT;
      const count = contentLines(lines);
      if (count > limit) {
        context.report({ loc, messageId: 'tooLong', data: { count, limit, rule: header ? 'ST-27' : 'ST-10' } });
      }
      if (code && looksLikeCode(lines)) context.report({ loc, messageId: 'commentedCode' });
    }

    const ownLine = (comment) =>
      sourceCode.lines[comment.loc.start.line - 1].slice(0, comment.loc.start.column).trim() === '';

    function groups() {
      const result = [];
      for (const comment of sourceCode.getAllComments()) {
        if (comment.type !== 'Line' && comment.type !== 'Block') continue;
        const last = result.at(-1)?.at(-1);
        const joins =
          last?.type === 'Line' &&
          comment.type === 'Line' &&
          ownLine(last) &&
          ownLine(comment) &&
          comment.loc.start.line === last.loc.start.line + 1;
        if (joins) result.at(-1).push(comment);
        else result.push([comment]);
      }
      return result;
    }

    function headerStartLine() {
      return sourceCode.text.startsWith('#!') ? 2 : 1;
    }

    return {
      Program() {
        groups().forEach((group, index) => {
          const [first] = group;
          const last = group.at(-1);
          const loc = { start: first.loc.start, end: last.loc.end };
          if (first.type === 'Block') {
            if (DIRECTIVE.test(first.value)) return;
            const header = !isSvelte && index === 0 && first.loc.start.line === headerStartLine();
            check(loc, blockLines(first.value), { header, code: !first.value.startsWith('*') });
            return;
          }
          const lines = group.map((comment) => comment.value.replace(/^\/+/, ''));
          if (lines.some((line) => DIRECTIVE.test(line))) return;
          const header = !isSvelte && index === 0 && first.loc.start.line === headerStartLine();
          check(loc, lines, { header, code: true });
        });
      },
      SvelteHTMLComment(node) {
        if (DIRECTIVE.test(node.value)) return;
        const header = node.loc.start.line === 1;
        const lines = htmlLines(node.value);
        check(node.loc, lines, { header, code: false });
        if (!header && MARKUP.test(node.value)) context.report({ node, messageId: 'commentedCode' });
      },
    };
  },
};
