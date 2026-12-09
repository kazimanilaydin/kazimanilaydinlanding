// Writes the profile: assets/sheet.svg, one tab per reference, and README.md.
//   npm run build
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PROFILE } from './lib/content.mjs';
import { renderSheet } from './lib/sheet.mjs';
import { renderTab } from './lib/tabs.mjs';
import { renderReadme } from './lib/readme.mjs';

export function build({ root = fileURLToPath(new URL('..', import.meta.url)), profile = PROFILE } = {}) {
  const files = {
    'assets/sheet.svg': renderSheet(profile),
    ...Object.fromEntries(profile.references.map((ref, i) => [`assets/${ref.file}`, renderTab(ref, i)])),
    'README.md': renderReadme(profile),
  };
  mkdirSync(join(root, 'assets'), { recursive: true });
  for (const [name, content] of Object.entries(files)) writeFileSync(join(root, name), content);
  return files;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [name, content] of Object.entries(build())) console.log(`${name}  ${(Buffer.byteLength(content) / 1024).toFixed(1)} KB`);
}
