// Small SVG helpers shared by the sheet and the reference tabs.
import { readFileSync } from 'node:fs';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const n = (v) => String(+Number(v).toFixed(2));

export const PAPER = '#11397d';
export const INK = '#eaf2ff';
export const LINE = '#a9c4f0';

// Blueprint paper: the blue ground under a 16px grid with every fifth line stronger. Returns the defs and the rects that use them.
export function paper(width, height) {
  return {
    defs:
      '<pattern id="g1" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 .5H16M.5 0V16" fill="none" stroke="#fff" stroke-opacity=".04"/></pattern>' +
      '<pattern id="g2" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="url(#g1)"/><path d="M0 .5H80M.5 0V80" fill="none" stroke="#fff" stroke-opacity=".08"/></pattern>',
    ground: `<rect width="${width}" height="${height}" fill="${PAPER}"/><rect width="${width}" height="${height}" fill="url(#g2)"/>`,
  };
}

// How each embedded face is named inside the SVGs.
const NARROW = "'Arial Narrow',sans-serif";
const MONO = 'ui-monospace,Menlo,Consolas,monospace';
export const FACES = {
  'barlow-condensed-500': { family: 'BC', weight: 500, fallback: NARROW },
  'barlow-condensed-600': { family: 'BC', weight: 600, fallback: NARROW },
  'barlow-condensed-700': { family: 'BC', weight: 700, fallback: NARROW },
  'dm-mono-400': { family: 'DMM', weight: 400, fallback: MONO },
  'dm-mono-500': { family: 'DMM', weight: 500, fallback: MONO },
  'caveat-700': { family: 'CV', weight: 700, fallback: 'cursive' },
};

// SVGs shown through <img> on GitHub cannot load a font file, so the faces travel inside them.
export function fontFaces(faces) {
  return [...new Set(faces)]
    .map((face) => {
      const { family, weight } = FACES[face];
      const data = readFileSync(new URL(`../../assets/fonts/${face}.woff2`, import.meta.url)).toString('base64');
      return `@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${data}) format('woff2')}`;
    })
    .join('');
}

// The CSS of a text style { face, size, tracking, fill }.
export function textCss({ face, size, tracking, fill }) {
  const { family, weight, fallback } = FACES[face];
  return `font-family:${family},${fallback};font-weight:${weight};font-size:${size}px${tracking ? `;letter-spacing:${tracking}px` : ''};fill:${fill}`;
}
