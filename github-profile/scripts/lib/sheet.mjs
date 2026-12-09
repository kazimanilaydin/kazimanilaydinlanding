// The blueprint sheet: one animated SVG that follows the approved design
// (board "03 · Blueprint") measure for measure. It draws itself once, then a
// token keeps walking the Think → Do loop. With animation off it rests as the
// finished drawing.
import { textWidth, wrapText } from './text.mjs';
import { esc, n, fontFaces, textCss, paper, PAPER, INK, LINE } from './svg.mjs';

// The sheet of the design is 848 × 1232, its four views spread evenly over the
// height. More content first takes up the room between the views; the sheet
// only grows once they are MIN_GAP apart.
const W = 848;
const H = 1232;
const LEFT = 42;
const RIGHT = W - LEFT;
const MIN_GAP = 28;
const PENCIL = '#ff8f80';
const TOKEN = '#ffd08a';

const STYLES = {
  cap: { face: 'barlow-condensed-600', size: 14, tracking: 3, fill: LINE },
  step: { face: 'barlow-condensed-600', size: 16, tracking: 2, fill: INK },
  th: { face: 'barlow-condensed-600', size: 13, tracking: 2, fill: LINE },
  note: { face: 'barlow-condensed-500', size: 16, tracking: 0.8, fill: INK },
  lbl: { face: 'barlow-condensed-500', size: 11, tracking: 2, fill: LINE },
  val: { face: 'barlow-condensed-600', size: 18, tracking: 1, fill: INK },
  ttl: { face: 'barlow-condensed-700', size: 34, tracking: 2, fill: INK },
  ref: { face: 'barlow-condensed-600', size: 18, tracking: 1.5, fill: INK },
  td: { face: 'dm-mono-400', size: 13, tracking: 0, fill: INK },
  tdb: { face: 'dm-mono-500', size: 13, tracking: 0, fill: INK },
  dim: { face: 'dm-mono-400', size: 13, tracking: 1, fill: INK },
  rep: { face: 'dm-mono-400', size: 13, tracking: 0, fill: LINE },
  num: { face: 'dm-mono-400', size: 12, tracking: 0, fill: LINE },
  fig: { face: 'dm-mono-400', size: 11, tracking: 0, fill: LINE },
  pen: { face: 'caveat-700', size: 26, tracking: 0, fill: PENCIL },
};
const NAME = { face: 'barlow-condensed-700', size: 88, tracking: 3 };

// The token rests DWELL seconds on each step, takes TRAVEL between two, and RETURN to come back round.
const DWELL = 0.6;
const TRAVEL = 1;
const RETURN = 4;
const LOOP_STARTS = 4;

const measure = (str, style) => textWidth(str, STYLES[style].face, STYLES[style].size, STYLES[style].tracking);

function fit(str, style, max, what) {
  const width = measure(str, style);
  if (width > max) throw new Error(`${what}: "${str}" is ${Math.ceil(width)}px wide but only ${Math.floor(max)}px fit`);
}

const anim = (delay, dur) => (delay === undefined ? '' : ` style="--s:${n(delay)}s${dur ? `;--t:${n(dur)}s` : ''}"`);

// Text that fades in. Trailing tracking belongs to the last glyph's advance, so anchored text is nudged to sit true.
function text(x, y, str, style, { anchor, delay } = {}) {
  const tracking = STYLES[style].tracking;
  const tx = x + (anchor === 'middle' ? tracking / 2 : anchor === 'end' ? tracking : 0);
  return `<text x="${n(tx)}" y="${n(y)}" class="${style}${delay === undefined ? '' : ' f'}"${anchor ? ` text-anchor="${anchor}"` : ''}${anim(delay)}>${esc(str)}</text>`;
}

// A stroke that draws itself.
function stroke(d, { color = LINE, width = 1, delay = 0, dur = 1 } = {}) {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" pathLength="1" class="d"${anim(delay, dur)}/>`;
}

const solid = (d, color, delay) => `<path d="${d}" fill="${color}" class="f"${anim(delay)}/>`;

// A red-pencil remark, tilted two degrees about its middle, that writes itself from left to right.
function pencil(id, left, baseline, middle, str, delay) {
  const width = measure(str, 'pen');
  const reveal = width + 16;
  return {
    clip:
      `<clipPath id="${id}"><rect x="${n(left - 8)}" y="${n(baseline - 34)}" width="${n(reveal)}" height="52">` +
      `<set attributeName="width" to="0" begin="0s" dur="${n(delay + 0.5)}s"/>` +
      `<animate attributeName="width" values="0;${n(reveal)}" begin="${n(delay)}s" dur="1.1s" fill="freeze"/></rect></clipPath>`,
    svg:
      `<g class="pw" clip-path="url(#${id})">` +
      `<text x="${n(left)}" y="${n(baseline)}" class="pen" transform="rotate(-2 ${n(left + width / 2)} ${n(middle)})">${esc(str)}</text></g>`,
  };
}

// Each view below is drawn from y = 0 and reports its height; the sheet stacks them.

// ---------------------------------------------------------------------------
// View A: the name in outlined lettering over a dimension line that carries the roles
// ---------------------------------------------------------------------------
function identity(p) {
  const out = [text(LEFT, 23, 'VIEW A · IDENTITY', 'cap', { delay: 0.2 })];
  const base = 115;
  let x = LEFT;
  [...p.name].forEach((ch, i) => {
    if (ch !== ' ') out.push(`<text x="${n(x)}" y="${base}" class="name" style="--s:${n(0.3 + i * 0.07)}s">${esc(ch)}</text>`);
    x += textWidth(ch, NAME.face, NAME.size) + NAME.tracking;
  });
  const right = x - NAME.tracking;
  if (right > RIGHT) throw new Error(`Name: "${p.name}" is ${Math.ceil(right - LEFT)}px wide but only ${RIGHT - LEFT}px fit`);

  const y = 142.5;
  const label = p.roles.join(' · ');
  const reach = measure(label, 'dim') / 2 + 14;
  const mid = (LEFT + right) / 2;
  fit(label, 'dim', right - LEFT - 80, 'Roles');
  out.push(
    stroke(`M${LEFT + 0.5} ${y - 8}v16M${n(right - 0.5)} ${y - 8}v16`, { delay: 1.7, dur: 0.5 }),
    stroke(`M${n(mid - reach)} ${y}H${LEFT + 10}M${n(mid + reach)} ${y}H${n(right - 10)}`, { delay: 1.9, dur: 0.8 }),
    solid(`M${LEFT + 1} ${y}l9 -4v8zM${n(right - 1)} ${y}l-9 -4v8z`, LINE, 2.5),
    text(mid, y + 4.5, label, 'dim', { anchor: 'middle', delay: 2.2 }),
  );

  const remark = pencil('pw1', RIGHT - measure(p.pencil.identity, 'pen'), 21.6, 13, p.pencil.identity, 2.6);
  out.push(remark.svg);
  return { svg: out.join(''), defs: remark.clip, height: 151 };
}

// ---------------------------------------------------------------------------
// Fig. 1: the loop, in ASME flow process chart symbols, with a token walking it
// ---------------------------------------------------------------------------
const SYMBOLS = {
  inspection: ['<rect x="-17" y="-17" width="34" height="34"', ''],
  operation: ['<circle r="18"', ''],
  combined: ['<rect x="-18" y="-18" width="36" height="36"', '<circle r="18"'],
  transport: ['<path d="M-19 -6h22v-9l16 15-16 15v-9h-22z"', ''],
  delay: ['<path d="M-14 -18h10a18 18 0 0 1 0 36h-10z"', ''],
  storage: ['<path d="M-18 -15h36L0 17z"', ''],
};

function flow(p) {
  const steps = p.flow;
  const out = [text(LEFT, 14, 'FIG. 1 · PROCESS FLOW, ASME CHART SYMBOLS', 'cap', { delay: 1.2 })];
  const cy = 95;
  const span = RIGHT - LEFT - 84;
  const pitch = span / (steps.length - 1);
  const xs = steps.map((_, k) => LEFT + 42 + k * pitch);

  steps.forEach((step, k) => {
    const shapes = SYMBOLS[step.symbol];
    if (!shapes) throw new Error(`Process flow: "${step.symbol}" is not a chart symbol (use ${Object.keys(SYMBOLS).join(', ')})`);
    fit(step.label, 'step', pitch - 16, 'Process flow');
    const delay = 1.6 + k * 0.25;
    out.push(
      text(xs[k], cy - 34, String(k + 1).padStart(2, '0'), 'num', { anchor: 'middle', delay }),
      `<g transform="translate(${n(xs[k])} ${cy})" class="st" style="--k:${k}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round">` +
        shapes.filter(Boolean).map((shape, i) => `${shape} pathLength="1" class="d"${anim(delay + i * 0.3, 0.9)}/>`).join('') +
        '</g>',
      text(xs[k], cy + 44, step.label, 'step', { anchor: 'middle', delay: delay + 0.3 }),
    );
    if (k < steps.length - 1) {
      out.push(
        stroke(`M${n(xs[k] + 42)} ${cy}H${n(xs[k + 1] - 50)}`, { color: INK, width: 2, delay: delay + 0.5, dur: 0.5 }),
        solid(`M${n(xs[k + 1] - 43)} ${cy}l-8 -4v8z`, INK, delay + 0.9),
      );
    }
  });

  // The way back, dashed, under the row.
  const first = xs[0];
  const last = xs[xs.length - 1];
  const under = cy + 100;
  out.push(
    `<g class="f"${anim(3.2)}>` +
      `<path d="M${n(last)} ${cy + 52}V${under}H${n(first)}V${cy + 61}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 6" class="rt"/>` +
      `<path d="M${n(first)} ${cy + 53}l-4 8h8z" fill="${INK}"/>` +
      '</g>',
    text((first + last) / 2, under - 16, 'REPEAT', 'rep', { anchor: 'middle', delay: 3.4 }),
  );

  // One token of work: it rests on each step, then comes back round.
  const lap = last - first;
  const length = 2 * lap + 200;
  const times = [0];
  const points = [0];
  let clock = 0;
  steps.forEach((_, k) => {
    clock += DWELL;
    times.push(clock);
    points.push((k * pitch) / length);
    if (k < steps.length - 1) {
      clock += TRAVEL;
      times.push(clock);
      points.push(((k + 1) * pitch) / length);
    }
  });
  const period = clock + RETURN;
  times.push(period);
  points.push(1);
  out.push(
    `<circle cx="${n(first)}" cy="${cy}" r="5" fill="${TOKEN}" filter="url(#glow)" class="tok f"${anim(LOOP_STARTS - 0.3)}>` +
      `<animateMotion begin="${LOOP_STARTS}s" dur="${n(period)}s" repeatCount="indefinite" calcMode="linear" ` +
      `keyTimes="${times.map((t) => n(t / period)).join(';')}" keyPoints="${points.map((d) => +d.toFixed(4)).join(';')}" path="M0 0H${n(lap)}V100H0Z"/>` +
      '</circle>',
  );

  const lit = (100 * DWELL) / period;
  const css =
    `.st{animation:st ${n(period)}s linear calc(${LOOP_STARTS}s + var(--k)*${n(DWELL + TRAVEL)}s) infinite}` +
    `@keyframes st{0%,${n(lit)}%{stroke:${TOKEN}}${n(lit + 2.5)}%,100%{stroke:${INK}}}` +
    '.rt{animation:rt 1.2s linear infinite}@keyframes rt{to{stroke-dashoffset:-12}}';
  return { svg: out.join(''), css, height: 215 };
}

// ---------------------------------------------------------------------------
// The stack as a bill of materials, with Fig. 2 beside it
// ---------------------------------------------------------------------------
// Where the table's 1px rules run: its outer edges and the three between the columns.
const RULES = [42.5, 98.5, 211.5, 455.5, 511.5];
const HEADINGS = ['ITEM', 'GROUP', 'PARTS', 'QTY'];
const CELL_PAD = 10.5;
const TABLE_TOP = 27;

function billOfMaterials(p) {
  const out = [text(LEFT, 14, 'BILL OF MATERIALS', 'cap', { delay: 2 })];
  const room = (column) => RULES[column + 1] - RULES[column] - 2 * CELL_PAD;
  const rows = p.bom.map((row) => {
    const where = `Bill of materials, ${row.group}`;
    fit(row.group, 'tdb', room(1), where);
    try {
      return { ...row, lines: wrapText(row.parts.join(', '), STYLES.td.face, STYLES.td.size, room(2)) };
    } catch (error) {
      throw new Error(`${where}: ${error.message}`);
    }
  });

  // A heading row of 37px, then 20px a line with 8px above and below, each row closed by its rule.
  const headBottom = TABLE_TOP + 37.5;
  let y = TABLE_TOP + 38;
  const rules = [];
  rows.forEach((row, r) => {
    const delay = 2.9 + r * 0.12;
    out.push(
      text(RULES[0] + CELL_PAD, y + 22, String(r + 1), 'td', { delay }),
      text(RULES[1] + CELL_PAD, y + 22, row.group, 'tdb', { delay }),
      ...row.lines.map((line, i) => text(RULES[2] + CELL_PAD, y + 22 + i * 20, line, 'td', { delay })),
      text(RULES[3] + CELL_PAD, y + 22, String(row.parts.length), 'td', { delay }),
    );
    y += 17 + 20 * row.lines.length;
    if (r < rows.length - 1) rules.push(y - 0.5);
  });
  const bottom = y;
  const left = RULES[0];
  const right = RULES[RULES.length - 1];

  out.push(
    `<rect x="${left}" y="${TABLE_TOP + 0.5}" width="${right - left}" height="${bottom - TABLE_TOP - 1}" fill="none" stroke="${LINE}" pathLength="1" class="d"${anim(2.2, 1.2)}/>`,
    stroke(RULES.slice(1, -1).map((x) => `M${x} ${TABLE_TOP + 0.5}V${bottom - 0.5}`).join(''), { delay: 2.5, dur: 0.8 }),
    stroke(`M${left} ${headBottom}H${right}` + rules.map((rule) => `M${left} ${rule}H${right}`).join(''), { delay: 2.5, dur: 0.8 }),
    ...HEADINGS.map((heading, c) => text(RULES[c] + CELL_PAD, TABLE_TOP + 24, heading, 'th', { delay: 2.7 })),
  );
  return { svg: out.join(''), bottom, right: right + 0.5 };
}

// Fig. 2: the white rabbit, dimensioned, built from nine ellipses. 264 × 232 as drawn.
const RABBIT = [
  [133, 142, 46.5, 40.5],
  [119.5, 151, 34.5, 31.5],
  [163, 121, 22.5, 28.5],
  [173.5, 86.5, 27, 22.5],
  [154, 46, 12, 31.5, -16],
  [176.5, 43, 12, 31.5, 4],
  [86.5, 136, 13.5, 13.5],
  [175, 175, 16.5, 9],
  [127, 178, 36, 9],
];

function rabbit(x) {
  const ellipses = RABBIT.map(
    ([cx, cy, rx, ry, turn], i) =>
      `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${turn ? ` transform="rotate(${turn} ${cx} ${cy})"` : ''} pathLength="1" class="d"${anim(3 + i * 0.22, 1)}/>`,
  ).join('');
  return (
    `<g transform="translate(${n(x)} 0)">` +
    `<g fill="none" stroke="${LINE}" stroke-width="0.9">` +
    `<path d="M133 4V206" stroke-dasharray="12 3 2 3" class="f"${anim(2.6)}/>` +
    `<path d="M40 12V187M34 12H46M34 187H46M46 12H150M46 187H98" pathLength="1" class="d"${anim(2.7, 0.9)}/>` +
    `<path d="M73 212H200M73 206V218M200 206V218M73 150V206M200 100V206" pathLength="1" class="d"${anim(2.9, 0.9)}/>` +
    `<path d="M182 30L214 12H252" pathLength="1" class="d"${anim(5, 0.5)}/>` +
    '</g>' +
    `<g fill="none" stroke="${INK}" stroke-width="1.5">${ellipses}</g>` +
    `<circle cx="184" cy="82" r="4" fill="${INK}" class="f"${anim(5.2)}/>` +
    `<text x="26" y="103" text-anchor="middle" transform="rotate(-90 26 103)" class="fig f"${anim(3.2)}>120</text>` +
    `<text x="136.5" y="228" text-anchor="middle" class="fig f"${anim(3.4)}>100</text>` +
    `<text x="216" y="8" class="fig f"${anim(5.3)}>EAR ×2</text>` +
    '</g>'
  );
}

function parts(p) {
  const table = billOfMaterials(p);
  const x = table.right + 30;
  const figure = rabbit(x) + text(x, 252, 'FIG. 2 · WHITE RABBIT', 'cap', { delay: 2.6 });
  return { svg: table.svg + figure, height: Math.max(table.bottom, 255) };
}

// ---------------------------------------------------------------------------
// General notes, with the title block beside them; both stand on the same line
// ---------------------------------------------------------------------------
const BLOCK = { width: 340, height: 254 };
const NOTES_WIDTH = RIGHT - LEFT - BLOCK.width - 24;

function generalNotes(p) {
  const lists = p.notes.map((note) => wrapText(note, STYLES.note.face, STYLES.note.size, NOTES_WIDTH - 22, STYLES.note.tracking));
  const listHeight = lists.reduce((sum, lines) => sum + 21 * lines.length, 0) + 6 * (lists.length - 1);
  const height = 27 + listHeight + 10 + 28.6;
  return {
    height,
    draw(top) {
      const out = [text(LEFT, top + 14, 'GENERAL NOTES', 'cap', { delay: 3 })];
      let y = top + 27;
      lists.forEach((lines, i) => {
        const delay = 3.2 + i * 0.15;
        out.push(text(LEFT + 16.8, y + 17, `${i + 1}.`, 'note', { anchor: 'end', delay }));
        lines.forEach((line, k) => out.push(text(LEFT + 22, y + 17 + 21 * k, line, 'note', { delay })));
        y += 21 * lines.length + 6;
      });
      if (measure(p.pencil.rabbit, 'pen') > NOTES_WIDTH) throw new Error(`Pencil note: "${p.pencil.rabbit}" runs into the title block`);
      const remark = pencil('pw2', LEFT, y + 4 + 21.9, y + 4 + 13.3, p.pencil.rabbit, 5.8);
      out.push(remark.svg);
      return { svg: out.join(''), defs: remark.clip };
    },
  };
}

function titleBlock(p, top) {
  const block = p.titleBlock;
  const x = RIGHT - BLOCK.width;
  const rules = [top + 71.5, top + 127.5, top + 195.5];
  const floor = top + BLOCK.height - 2;
  const out = [];
  const cell = (cx, baseline, room, label, value, delay) => {
    fit(value, 'val', room, `Title block, ${label}`);
    out.push(text(cx, baseline, label, 'lbl', { delay }), text(cx, baseline + 23, value, 'val', { delay: delay + 0.1 }));
  };

  out.push(
    `<rect x="${x}" y="${top}" width="${BLOCK.width}" height="${BLOCK.height}" fill="${PAPER}" class="f"${anim(3.1)}/>`,
    `<rect x="${x + 1}" y="${top + 1}" width="${BLOCK.width - 2}" height="${BLOCK.height - 2}" fill="none" stroke="${INK}" stroke-width="2" pathLength="1" class="d"${anim(3.2, 1.2)}/>`,
    stroke(rules.map((y) => `M${x + 2} ${y}H${x + BLOCK.width - 2}`).join(''), { delay: 3.6, dur: 0.8 }),
    stroke(`M${x + 169.5} ${rules[0] + 0.5}V${rules[1] - 0.5}` + [85.5, 169.5, 253.5].map((dx) => `M${x + dx} ${rules[2] + 0.5}V${floor}`).join(''), { delay: 3.8, dur: 0.6 }),
  );

  fit(block.title, 'ttl', BLOCK.width - 28, 'Title block, TITLE');
  out.push(text(x + 14, top + 22, 'TITLE', 'lbl', { delay: 3.9 }), text(x + 14, top + 58, block.title, 'ttl', { delay: 4 }));
  cell(x + 14, top + 92, 142, 'DRAWN BY', block.drawnBy, 4.1);
  cell(x + 182, top + 92, 142, 'LOCATION', block.location, 4.2);

  // The references are named here; the tabs under the sheet are where they can be clicked.
  out.push(text(x + 14, top + 148, 'REFERENCES', 'lbl', { delay: 4.3 }));
  let rx = x + 14;
  p.references.forEach((ref, i) => {
    out.push(text(rx, top + 179, ref.label, 'ref', { delay: 4.4 + i * 0.12 }));
    rx += measure(ref.label, 'ref') + 21.5;
  });
  if (rx - 21.5 > x + BLOCK.width - 14) throw new Error(`Title block, REFERENCES: ${p.references.map((ref) => ref.label).join(', ')} do not fit on one line`);

  cell(x + 12, top + 216, 62, 'DWG NO.', block.drawingNo, 4.7);
  cell(x + 96, top + 216, 62, 'SINCE', block.since, 4.8);
  cell(x + 180, top + 216, 62, 'SHEET', block.sheet, 4.9);
  cell(x + 264, top + 216, 62, 'REV', block.revision, 5);
  return out.join('');
}

function footer(p) {
  const notes = generalNotes(p);
  const height = Math.max(notes.height, BLOCK.height);
  const drawn = notes.draw(height - notes.height);
  return { svg: drawn.svg + titleBlock(p, height - BLOCK.height), defs: drawn.defs, height };
}

// ---------------------------------------------------------------------------
// The sheet
// ---------------------------------------------------------------------------
export function renderSheet(p) {
  const views = [identity(p), flow(p), parts(p), footer(p)];
  const content = views.reduce((sum, view) => sum + view.height, 0);
  const spare = H - 2 * LEFT - content;
  const gap = Math.max(MIN_GAP, spare / (views.length - 1));
  const height = Math.round(2 * LEFT + content + gap * (views.length - 1));

  let y = LEFT;
  const body = views.map((view) => {
    const placed = `<g transform="translate(0 ${Math.round(y)})">${view.svg}</g>`;
    y += view.height + gap;
    return placed;
  });

  const sheetPaper = paper(W, height);
  const css =
    fontFaces([...Object.values(STYLES).map((style) => style.face), NAME.face]) +
    Object.entries(STYLES).map(([name, style]) => `.${name}{${textCss(style)}}`).join('') +
    `.name{${textCss({ ...NAME, tracking: 0, fill: 'none' })};stroke:${INK};stroke-width:1.6;stroke-linejoin:round;stroke-dasharray:700;animation:lt 1.5s ease-in-out var(--s,0s) both}` +
    '@keyframes lt{from{stroke-dashoffset:700}}' +
    '.d{stroke-dasharray:1;animation:d var(--t,1s) cubic-bezier(.6,0,.2,1) var(--s,0s) both}@keyframes d{from{stroke-dashoffset:1}}' +
    '.f{animation:f .6s ease-out var(--s,0s) both}@keyframes f{from{opacity:0}}' +
    views.map((view) => view.css ?? '').join('') +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important}.tok{display:none}.pw{clip-path:none!important}}';

  const description =
    `${p.name}: ${p.roles.join(', ').toLowerCase()}. Process flow: ${p.flow.map((step) => step.label.toLowerCase()).join(', ')}, then repeat. ` +
    `Bill of materials: ${p.bom.map((row) => `${row.group}: ${row.parts.join(', ')}`).join('. ')}. ` +
    `Notes: ${p.notes.join(' ')} Title: ${p.titleBlock.title}. Located in ${p.titleBlock.location}. On GitHub since ${p.titleBlock.since}.`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}" role="img" aria-labelledby="t d">` +
    `<title id="t">${esc(p.name)} — engineering drawing: ${esc(p.titleBlock.title)}</title><desc id="d">${esc(description)}</desc>` +
    '<defs>' +
    sheetPaper.defs +
    '<filter id="glow" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    views.map((view) => view.defs ?? '').join('') +
    '</defs>' +
    `<style>${css}</style>` +
    sheetPaper.ground +
    `<rect x="15" y="15" width="${W - 30}" height="${height - 30}" fill="none" stroke="${INK}" stroke-width="2" pathLength="1" class="d"${anim(0, 1.8)}/>` +
    body.join('') +
    '</svg>\n'
  );
}
