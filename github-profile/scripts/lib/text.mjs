// Measures and wraps text from the embedded fonts' glyph advances. The sheet
// is laid out without a browser, so this is how the generator knows what fits.
import { readFileSync } from 'node:fs';

const METRICS = JSON.parse(readFileSync(new URL('../../assets/fonts/metrics.json', import.meta.url), 'utf8'));

export function textWidth(text, face, size, tracking = 0) {
  const font = METRICS[face];
  if (!font) throw new Error(`Unknown font face "${face}"`);
  const chars = [...text];
  let units = 0;
  for (const ch of chars) {
    const advance = font.advances[ch.codePointAt(0)];
    if (advance === undefined) throw new Error(`"${ch}" is not in the embedded ${face} subset (see scripts/build-fonts.py)`);
    units += advance;
  }
  return (units * size) / font.unitsPerEm + tracking * Math.max(0, chars.length - 1);
}

export function wrapText(text, face, size, maxWidth, tracking = 0) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (textWidth(word, face, size, tracking) > maxWidth) throw new Error(`"${word}" is wider than its ${maxWidth}px column`);
    const candidate = line ? `${line} ${word}` : word;
    if (textWidth(candidate, face, size, tracking) <= maxWidth) line = candidate;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}
