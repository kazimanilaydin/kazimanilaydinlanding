// A reference tab: the small clickable drawing under the sheet, one for each
// reference named in the sheet's title block. It is laid out like a cell of
// that block: a small caption over the value.
import { textWidth } from './text.mjs';
import { esc, n, fontFaces, textCss, paper, INK, LINE } from './svg.mjs';

const W = 272;
const H = 64;
const FACE = 'barlow-condensed-600';
const LABEL = { face: FACE, size: 22, tracking: 2, fill: INK };
const LABEL_X = 22;
const LABEL_ROOM = W - LABEL_X - 56;

export function renderTab(ref, index = 0) {
  const width = textWidth(ref.label, LABEL.face, LABEL.size, LABEL.tracking);
  if (width > LABEL_ROOM) throw new Error(`Reference tab: "${ref.label}" is ${Math.ceil(width)}px wide but only ${LABEL_ROOM}px fit`);
  const ground = paper(W, H);
  const css =
    fontFaces([FACE]) +
    `.s{${textCss({ face: FACE, size: 11, tracking: 2, fill: LINE })}}` +
    `.l{${textCss(LABEL)}}` +
    '.d{stroke-dasharray:1;animation:d 1.2s cubic-bezier(.6,0,.2,1) var(--s,0s) both}@keyframes d{from{stroke-dashoffset:1}}' +
    `.go{animation:go 3.6s ease-in-out ${n(1.6 + index * 0.5)}s infinite}@keyframes go{0%,68%,100%{transform:none}82%{transform:translate(3px,-3px)}}` +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">` +
    `<title id="t">${esc(ref.title ?? ref.label)}</title><defs>${ground.defs}</defs><style>${css}</style>` +
    ground.ground +
    // The frame stands 5px inside the paper, like the sheet's, so it reads on a light page as well as a dark one.
    `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="none" stroke="${INK}" stroke-width="2" pathLength="1" class="d" style="--s:${n(index * 0.15)}s"/>` +
    `<text x="${LABEL_X}" y="26" class="s">REFERENCE</text>` +
    `<text x="${LABEL_X}" y="48" class="l">${esc(ref.label)}</text>` +
    `<g class="go" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M${W - 42} 39L${W - 28} 25M${W - 38} 25h10v10"/></g>` +
    '</svg>\n'
  );
}
