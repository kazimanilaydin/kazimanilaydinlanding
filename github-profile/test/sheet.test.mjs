import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSheet } from '../scripts/lib/sheet.mjs';
import { PROFILE } from '../scripts/lib/content.mjs';
import { parseSvg, assertSelfContained, assertReferencesResolve, assertFacesEmbedded, assertCompleteAtRest, assertStillForReducedMotion } from './helpers.mjs';

const texts = (svg) => parseSvg(svg).filter((el) => el.name === 'text').map((el) => el.text);
const heightOf = (svg) => Number(parseSvg(svg)[0].attributes.height);
const words = (strings) => strings.flatMap((string) => string.split(/\s+/)).filter(Boolean).sort();

// A small drawing whose every word is known, to tell what the sheet adds of its own.
const SMALL = {
  name: 'ADA B',
  roles: ['ONE', 'TWO'],
  pencil: { identity: 'first remark', rabbit: 'second remark' },
  flow: [
    { label: 'GO', symbol: 'operation' },
    { label: 'STOP', symbol: 'storage' },
  ],
  bom: [{ group: 'Tools', parts: ['Saw', 'Plane', 'Chisel'] }],
  notes: ['KEEP DRY.'],
  titleBlock: { title: 'BENCH', drawnBy: 'A. B.', location: 'HOME', drawingNo: 'X-1', since: '1999', sheet: '2 OF 3', revision: 'C' },
  references: [{ label: 'SHOP', title: 'Shop', url: 'https://example.com/shop', file: 'ref-shop.svg' }],
};

// The captions of the approved design (board "03 · Blueprint", as its owner last edited it).
const CAPTIONS = [
  'VIEW A · IDENTITY',
  'FIG. 1 · PROCESS FLOW, ASME CHART SYMBOLS',
  'REPEAT',
  'BILL OF MATERIALS',
  'ITEM',
  'GROUP',
  'PARTS',
  'QTY',
  '120',
  '100',
  'EAR ×2',
  'FIG. 2 · WHITE RABBIT',
  'GENERAL NOTES',
  'TITLE',
  'DRAWN BY',
  'LOCATION',
  'REFERENCES',
  'DWG NO.',
  'SINCE',
  'SHEET',
  'REV',
];

test('the sheet says the content and the captions of the approved design, and nothing else', () => {
  const elements = parseSvg(renderSheet(SMALL)).filter((el) => el.name === 'text');
  const lettering = elements.filter((el) => el.attributes.class === 'name').map((el) => el.text);
  const copy = elements.filter((el) => el.attributes.class !== 'name').map((el) => el.text);
  assert.equal(lettering.join(''), 'ADAB');
  const content = [
    'first remark',
    'ONE · TWO',
    '01',
    'GO',
    '02',
    'STOP',
    '1',
    'Tools',
    'Saw, Plane, Chisel',
    '3',
    '1.',
    'KEEP DRY.',
    'second remark',
    'BENCH',
    'A. B.',
    'HOME',
    'SHOP',
    'X-1',
    '1999',
    '2 OF 3',
    'C',
  ];
  assert.deepEqual(words(copy), words([...CAPTIONS, ...content]));
});

test('the profile is drawn on a sheet the size of the approved design', () => {
  // The design is an 896 × 1280 artboard with 24px of page ground around the sheet.
  const root = parseSvg(renderSheet(PROFILE))[0].attributes;
  assert.deepEqual([root.width, root.height], ['848', '1232']);
});

test('a little more content takes up the spare room of the sheet instead of resizing it', () => {
  assert.equal(heightOf(renderSheet({ ...PROFILE, notes: [...PROFILE.notes, 'ONE MORE.'] })), 1232);
});

test('copy with markup characters reaches the sheet intact', () => {
  const svg = renderSheet({ ...PROFILE, notes: ['R&D <LAB> "ONE"'] });
  assert.ok(texts(svg).includes('R&D <LAB> "ONE"'));
});

test('every part of the bill of materials is listed, with its count', () => {
  // Three and five parts, so the counts cannot be mistaken for the item numbers 1 and 2.
  const bom = [
    { group: 'First', parts: ['Alpha', 'Beta', 'Gamma'] },
    { group: 'Second', parts: ['Pi', 'Rho', 'Tau', 'Phi', 'Chi'] },
  ];
  const found = texts(renderSheet({ ...PROFILE, bom }));
  for (const expected of ['First', 'Alpha, Beta, Gamma', '3', 'Second', 'Pi, Rho, Tau, Phi, Chi', '5']) {
    assert.ok(found.includes(expected), `missing "${expected}"`);
  }
});

test('a parts list longer than its cell continues on the next line', () => {
  // DM Mono at 13px is 7.8px a glyph and the parts cell holds 223px: 28 glyphs fit, 29 do not.
  // "Aaaaaaaaa, Bbbbbbbbb," is 21 glyphs; with " Ccccccccc" it would be 31.
  const bom = [{ group: 'Tools', parts: ['Aaaaaaaaa', 'Bbbbbbbbb', 'Ccccccccc'] }];
  const found = texts(renderSheet({ ...PROFILE, bom }));
  assert.ok(found.includes('Aaaaaaaaa, Bbbbbbbbb,'), 'missing the first line');
  assert.ok(found.includes('Ccccccccc'), 'missing the second line');
});

test('a part too wide for its cell stops the build and names the group', () => {
  const bom = [{ group: 'Frontend', parts: ['AVeryLongPartNameThatNoCellCouldEverHold'] }, ...PROFILE.bom.slice(1)];
  assert.throws(() => renderSheet({ ...PROFILE, bom }), /Frontend/);
});

test('a name wider than the sheet stops the build', () => {
  assert.throws(() => renderSheet({ ...PROFILE, name: 'KAZIM ANIL AYDIN KAZIM ANIL AYDIN' }), /Name/);
});

test('a chart symbol the sheet cannot draw is refused by name', () => {
  const flow = [{ label: 'THINK', symbol: 'bogus' }, ...PROFILE.flow.slice(1)];
  assert.throws(() => renderSheet({ ...PROFILE, flow }), /bogus/);
});

test('reference labels that cannot share one line stop the build', () => {
  const references = PROFILE.references.map((ref) => ({ ...ref, label: 'A VERY LONG REFERENCE LABEL' }));
  assert.throws(() => renderSheet({ ...PROFILE, references }), /REFERENCES/);
});

test('a pencil note that would run into the title block stops the build', () => {
  const pencil = { ...PROFILE.pencil, rabbit: 'follow the white rabbit all the way down the rabbit hole' };
  assert.throws(() => renderSheet({ ...PROFILE, pencil }), /follow the white rabbit all the way/);
});

test('a longer notes list makes the sheet taller instead of running past the frame', () => {
  const base = heightOf(renderSheet(PROFILE));
  const longer = heightOf(renderSheet({ ...PROFILE, notes: [...PROFILE.notes, ...PROFILE.notes, ...PROFILE.notes] }));
  assert.ok(longer > base, `expected ${longer} to be greater than ${base}`);
});

test('the sheet loads nothing from outside its own file', () => assertSelfContained(renderSheet(PROFILE)));

test('every reference to a clip, filter or pattern in the sheet points at something in the file', () => assertReferencesResolve(renderSheet(PROFILE)));

test('every face the sheet sets text in is embedded in the sheet', () => assertFacesEmbedded(renderSheet(PROFILE)));

test('the drawing is complete when no animation runs', () => assertCompleteAtRest(renderSheet(PROFILE)));

test('the sheet stops moving for viewers who ask for reduced motion', () => assertStillForReducedMotion(renderSheet(PROFILE)));
