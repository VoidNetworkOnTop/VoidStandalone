// Points index.html at a different game server.
//
//   node tools/set-backend.mjs https://your-server.example
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../index.html', import.meta.url);
const html = readFileSync(file, 'utf8');
const current = html.match(/<base href="(https?:\/\/[^/"]+)\/">/)?.[1];

let next;
try {
  next = new URL(process.argv[2]);
} catch {
  console.error(`Usage: node tools/set-backend.mjs https://your-server.example\nCurrent: ${current}`);
  process.exit(1);
}
if (!current || !/^https?:$/.test(next.protocol)) {
  console.error(current ? 'The address must start with http:// or https://' : 'No <base> tag found in index.html');
  process.exit(1);
}

writeFileSync(file, html.replaceAll(current, next.origin));
console.log(`${current} -> ${next.origin} (${html.split(current).length - 1} places)`);
