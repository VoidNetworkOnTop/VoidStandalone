// Checks gg.js for mistakes. Run it after adding or editing games.
//
//   node tools/check-catalog.mjs
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// gg.js is written for the browser, so give it the globals it expects there.
globalThis.window = {};
globalThis.__uv$config = { prefix: '/', encodeUrl: encodeURIComponent };

const root = fileURLToPath(new URL('..', import.meta.url));
const source = readFileSync(`${root}gg.js`, 'utf8');
const { gamesData } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

const errors = [];
const warnings = [];
const titles = new Map();
const links = new Map();

gamesData.forEach((game, i) => {
  const name = game.title || `Game #${i + 1}`;
  for (const field of ['title', 'imgSrc', 'link']) {
    if (typeof game[field] !== 'string' || !game[field].trim()) errors.push(`${name}: missing ${field}`);
  }
  for (const field of ['imgSrc', 'thumb']) {
    if (game[field]?.startsWith('/img/') && !existsSync(root + game[field].slice(1))) errors.push(`${name}: ${game[field]} doesn't exist`);
  }
  if (links.has(game.link)) errors.push(`${name}: same link as ${links.get(game.link)}`);
  links.set(game.link, name);
  const key = name.trim().toLowerCase();
  if (titles.has(key)) warnings.push(`${name}: title is used more than once`);
  titles.set(key, name);
});

for (const warning of warnings) console.log(`warning  ${warning}`);
for (const error of errors) console.log(`error    ${error}`);
console.log(`${gamesData.length} games, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
