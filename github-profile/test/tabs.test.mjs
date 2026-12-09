import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderTab } from '../scripts/lib/tabs.mjs';
import { parseSvg, assertSelfContained, assertReferencesResolve, assertFacesEmbedded, assertCompleteAtRest, assertStillForReducedMotion } from './helpers.mjs';

const sample = { label: 'EXAMPLE' };

test('a tab says it is a reference and shows its label, nothing else', () => {
  const texts = parseSvg(renderTab(sample, 0)).filter((el) => el.name === 'text').map((el) => el.text);
  assert.deepEqual(texts.sort(), ['EXAMPLE', 'REFERENCE']);
});

test('the frame of a tab sits inside its paper, so it shows on any page color', () => {
  const elements = parseSvg(renderTab(sample, 0));
  const { width, height } = elements[0].attributes;
  const frames = elements.filter((el) => el.name === 'rect' && el.attributes.fill === 'none' && el.attributes.stroke);
  assert.equal(frames.length, 1);
  const frame = Object.fromEntries(['x', 'y', 'width', 'height', 'stroke-width'].map((name) => [name, Number(frames[0].attributes[name])]));
  const half = frame['stroke-width'] / 2;
  const margins = [frame.x - half, frame.y - half, width - (frame.x + frame.width + half), height - (frame.y + frame.height + half)];
  assert.ok(Math.min(...margins) >= 3, `the frame comes within ${Math.min(...margins)}px of the edge`);
});

test('a label too long for the tab stops the build', () => {
  assert.throws(() => renderTab({ label: 'A LABEL MUCH TOO LONG FOR ONE SMALL TAB' }, 0), /A LABEL MUCH TOO LONG/);
});

test('a tab loads nothing from outside its own file', () => assertSelfContained(renderTab(sample, 0)));

test('every reference inside a tab points at something in the file', () => assertReferencesResolve(renderTab(sample, 0)));

test('every face a tab sets text in is embedded in the tab', () => assertFacesEmbedded(renderTab(sample, 0)));

test('a tab is complete when no animation runs', () => assertCompleteAtRest(renderTab(sample, 0)));

test('a tab stops moving for viewers who ask for reduced motion', () => assertStillForReducedMotion(renderTab(sample, 0)));
