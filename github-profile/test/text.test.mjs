import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textWidth, wrapText } from '../scripts/lib/text.mjs';

// Expected values are worked out by hand from the fonts' advance widths:
// DM Mono draws every glyph 600/1000 em wide; Barlow Condensed Bold has A = 482, I = 230, M = 548.

test('a monospace string is as wide as its glyph count times the fixed advance', () => {
  assert.equal(textWidth('ABC', 'dm-mono-400', 10), 18);
});

test('tracking is added between glyphs, not after the last one', () => {
  assert.equal(textWidth('ABC', 'dm-mono-400', 10, 2), 22);
});

test('a proportional string adds up each glyph\'s own advance', () => {
  assert.equal(textWidth('AIM', 'barlow-condensed-700', 100), 126);
});

test('a character the embedded font cannot draw is refused by name', () => {
  assert.throws(() => textWidth('A→B', 'dm-mono-400', 10), /→/);
});

test('words move to the next line once the column is full', () => {
  assert.deepEqual(wrapText('AAA BBB CCC', 'dm-mono-400', 10, 45), ['AAA BBB', 'CCC']);
});

test('a line that fits the column exactly stays on one line', () => {
  assert.deepEqual(wrapText('AAA BBB', 'dm-mono-400', 10, 42), ['AAA BBB']);
});

test('a single word wider than the column is an error, not an overflow', () => {
  assert.throws(() => wrapText('ABCDEFGHIJ', 'dm-mono-400', 10, 30), /ABCDEFGHIJ/);
});
