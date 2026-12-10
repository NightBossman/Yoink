// Audyt zależności (CI-11): alarmy w zależnościach, które trafiają do dodatku, przerywają skrypt, a alarmy w narzędziach
// deweloperskich są wypisane do oceny, bo zwykle dotyczą tylko komputera, na którym się buduje. Na końcu lista
// pakietów z nowszymi wersjami (npm outdated). Nigdy nie poprawia niczego sam: `npm audit fix --force` jest zakazane.
// Użycie: npm run audit
import { spawnSync } from 'node:child_process';

/** Wynik polecenia npm w JSON-ie; npm audit i npm outdated kończą się kodem 1, gdy coś znajdą, więc kod się pomija. */
function npmJson(args) {
  const result = spawnSync('npm', [...args, '--json'], { encoding: 'utf8', shell: true, maxBuffer: 64 * 1024 * 1024 });
  try {
    return JSON.parse(result.stdout || '{}');
  } catch {
    console.error(`npm ${args.join(' ')}: nieczytelny wynik.\n${result.stderr}`);
    process.exit(2);
  }
}

const describe = (name, item) => `  ${name} (${item.severity})${item.isDirect ? ', bezpośrednia' : ''}: ${item.range}`;

const production = npmJson(['audit', '--omit=dev']).vulnerabilities ?? {};
const all = npmJson(['audit']).vulnerabilities ?? {};
const devOnly = Object.entries(all).filter(([name]) => !(name in production));

console.log(`Zależności dodatku: ${String(Object.keys(production).length)} alarmów.`);
for (const [name, item] of Object.entries(production)) console.log(describe(name, item));
console.log(`Narzędzia deweloperskie: ${String(devOnly.length)} alarmów do oceny.`);
for (const [name, item] of devOnly) console.log(describe(name, item));

const outdated = Object.entries(npmJson(['outdated']));
console.log(`Nowsze wersje: ${String(outdated.length)} pakietów.`);
for (const [name, info] of outdated) {
  console.log(`  ${name}: ${String(info.current)} → ${String(info.wanted)} (najnowsza ${String(info.latest)})`);
}
process.exit(Object.keys(production).length > 0 ? 1 : 0);
