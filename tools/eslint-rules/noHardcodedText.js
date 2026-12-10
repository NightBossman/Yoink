// Reguła ESLinta pilnująca, żeby teksty dla właściciela leżały wyłącznie w src/i18n/ (PL-01). W szablonach komponentów
// zgłasza tekst z literami i napisy w atrybutach czytanych przez człowieka, a w kodzie napisy z polskimi znakami
// oraz napisy przypisywane do pól widocznych na ekranie, np. `title` pozycji menu albo `textContent` elementu.

const LETTER = /\p{L}/u;
const POLISH = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„”]/u;

/** Atrybuty i właściwości komponentów, których wartość czyta człowiek. */
const TEXT_ATTRIBUTES = new Set([
  'title',
  'alt',
  'placeholder',
  'label',
  'text',
  'hint',
  'tooltip',
  'heading',
  'caption',
  'description',
  'message',
  'aria-label',
  'aria-description',
  'aria-roledescription',
  'aria-valuetext',
  'aria-placeholder',
]);

/** Pola obiektów i elementów, które trafiają na ekran, np. `browser.menus.create({ title })` albo `el.textContent`. */
const TEXT_FIELDS = new Set([
  'textContent',
  'innerText',
  'title',
  'label',
  'placeholder',
  'alt',
  'ariaLabel',
  'tooltip',
]);

const NOT_TEMPLATE = new Set(['SvelteScriptElement', 'SvelteStyleElement']);

function stringValue(node) {
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node.type === 'TemplateLiteral')
    return node.quasis.map((quasi) => quasi.value.cooked ?? quasi.value.raw).join('');
  return null;
}

/** Napisy, które wyrażenie może dać na ekran: obie gałęzie `a ? 'x' : 'y'` i prawa strona `a && 'x'`. */
function textCandidates(node) {
  if (node.type === 'ConditionalExpression')
    return [...textCandidates(node.consequent), ...textCandidates(node.alternate)];
  if (node.type === 'LogicalExpression') return [...textCandidates(node.left), ...textCandidates(node.right)];
  return [node];
}

function fieldName(node) {
  if (node.computed) return null;
  const key = node.type === 'MemberExpression' ? node.property : node.key;
  if (key.type === 'Identifier') return key.name;
  return key.type === 'Literal' && typeof key.value === 'string' ? key.value : null;
}

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Zakaz tekstów dla właściciela wpisanych na sztywno poza src/i18n/ (PL-01).' },
    schema: [],
    messages: {
      hardcoded: 'Tekst wpisany na sztywno: teksty dla właściciela leżą wyłącznie w src/i18n/ (PL-01).',
    },
  },
  create(context) {
    const reported = new Set();
    const report = (node) => {
      reported.add(node);
      context.report({ node, messageId: 'hardcoded' });
    };
    const checkValue = (expression) => {
      for (const node of textCandidates(expression)) {
        const value = stringValue(node);
        if (value !== null && LETTER.test(value)) report(node);
      }
    };
    const isTextAttribute = (node) =>
      node?.type === 'SvelteAttribute' && TEXT_ATTRIBUTES.has(node.key.name.toLowerCase());

    return {
      SvelteText(node) {
        if (!NOT_TEMPLATE.has(node.parent.type) && LETTER.test(node.value)) report(node);
      },
      SvelteAttribute(node) {
        if (!isTextAttribute(node)) return;
        for (const part of node.value) {
          if (part.type === 'SvelteLiteral' && LETTER.test(part.value)) report(part);
        }
      },
      SvelteMustacheTag(node) {
        const inAttribute = /(Attribute|Directive)$/.test(node.parent.type);
        if (node.kind === 'text' && (!inAttribute || isTextAttribute(node.parent))) checkValue(node.expression);
      },
      AssignmentExpression(node) {
        if (node.left.type === 'MemberExpression' && TEXT_FIELDS.has(fieldName(node.left))) checkValue(node.right);
      },
      Property(node) {
        if (node.parent.type === 'ObjectExpression' && TEXT_FIELDS.has(fieldName(node))) checkValue(node.value);
      },
      Literal(node) {
        if (!reported.has(node) && typeof node.value === 'string' && POLISH.test(node.value)) report(node);
      },
      TemplateLiteral(node) {
        if (!reported.has(node) && node.quasis.some((quasi) => POLISH.test(quasi.value.cooked ?? quasi.value.raw))) {
          report(node);
        }
      },
    };
  },
};
