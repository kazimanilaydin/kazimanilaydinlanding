import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../scripts/build.mjs';
import { PROFILE } from '../scripts/lib/content.mjs';

const profile = {
  ...PROFILE,
  references: [
    { label: 'ONE', title: 'One', url: 'https://example.com/one', file: 'ref-one.svg' },
    { label: 'TWO', title: 'Two', url: 'https://example.com/two', file: 'ref-two.svg' },
  ],
};

function buildInto(profile) {
  const root = mkdtempSync(join(tmpdir(), 'profile-'));
  build({ root, profile });
  return root;
}

test('the build writes the sheet and one tab per reference', () => {
  const root = buildInto(profile);
  assert.deepEqual(readdirSync(join(root, 'assets')).sort(), ['ref-one.svg', 'ref-two.svg', 'sheet.svg']);
});

test('every image the README shows is one the build wrote', () => {
  const root = buildInto(profile);
  const shown = [...readFileSync(join(root, 'README.md'), 'utf8').matchAll(/<img[^>]*\ssrc="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(shown.sort(), ['./assets/ref-one.svg', './assets/ref-two.svg', './assets/sheet.svg']);
});

test('each tab in the README opens the address of its reference', () => {
  const readme = readFileSync(join(buildInto(profile), 'README.md'), 'utf8');
  assert.match(readme, /<a href="https:\/\/example\.com\/one"><img[^>]*src="\.\/assets\/ref-one\.svg"/);
  assert.match(readme, /<a href="https:\/\/example\.com\/two"><img[^>]*src="\.\/assets\/ref-two\.svg"/);
});

test('every README image carries a text alternative', () => {
  const readme = readFileSync(join(buildInto(profile), 'README.md'), 'utf8');
  const images = [...readme.matchAll(/<img[^>]*>/g)].map((match) => match[0]);
  assert.deepEqual(images.filter((img) => !/\salt="[^"]+"/.test(img)), []);
});

test('each tab is announced by the name of its reference', () => {
  const readme = readFileSync(join(buildInto(profile), 'README.md'), 'utf8');
  assert.match(readme, /<img[^>]*src="\.\/assets\/ref-one\.svg"[^>]*\salt="One"/);
  assert.match(readme, /<img[^>]*src="\.\/assets\/ref-two\.svg"[^>]*\salt="Two"/);
});

test('the README describes Fig. 2 the way the sheet captions it', () => {
  const readme = readFileSync(join(buildInto(profile), 'README.md'), 'utf8');
  assert.ok(readme.includes('Fig. 2, a white rabbit. General notes:'), 'Fig. 2 should be described as a white rabbit and nothing more');
});
