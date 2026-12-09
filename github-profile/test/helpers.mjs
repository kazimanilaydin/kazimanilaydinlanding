import assert from 'node:assert/strict';
import { SaxesParser } from 'saxes';

// Parses the way a browser parses an SVG image: strictly. Returns every
// element in document order with its attributes and the text inside it.
export function parseSvg(svg) {
  const parser = new SaxesParser({ xmlns: true });
  const errors = [];
  const elements = [];
  const open = [];
  parser.on('error', (error) => errors.push(error.message));
  parser.on('opentag', (tag) => {
    const attributes = Object.fromEntries(Object.entries(tag.attributes).map(([name, attr]) => [name, attr.value]));
    const element = { name: tag.local, attributes, text: '' };
    elements.push(element);
    open.push(element);
  });
  const addText = (text) => open.forEach((element) => (element.text += text));
  parser.on('text', addText);
  parser.on('cdata', addText);
  parser.on('closetag', () => open.pop());
  parser.write(svg).close();
  assert.deepEqual(errors, [], 'the SVG must be well-formed XML');
  return elements;
}

export const styleOf = (elements) => elements.filter((el) => el.name === 'style').map((el) => el.text).join('\n');

// Splits a stylesheet into its top-level blocks: [{ prelude, body }].
export function cssBlocks(css) {
  const blocks = [];
  let depth = 0;
  let start = 0;
  let open = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{' && depth++ === 0) open = i;
    else if (css[i] === '}' && --depth === 0) {
      blocks.push({ prelude: css.slice(start, open).trim(), body: css.slice(open + 1, i) });
      start = i + 1;
    }
  }
  return blocks;
}

// The declarations of one rule body as { property: value }.
export const declarations = (body) =>
  Object.fromEntries(body.split(';').filter((d) => d.includes(':')).map((d) => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()]));

// Every plain style rule, including those nested in @media blocks.
export function styleRules(css) {
  return cssBlocks(css).flatMap((block) => {
    if (block.prelude.startsWith('@media')) return styleRules(block.body);
    return block.prelude.startsWith('@') ? [] : [block];
  });
}

// --- Checks every generated image must pass -------------------------------

// GitHub serves README images through a proxy that blocks anything they try to load.
export function assertSelfContained(svg) {
  const elements = parseSvg(svg);
  const css = styleOf(elements);
  const outside = [];
  for (const el of elements) {
    for (const [name, value] of Object.entries(el.attributes)) {
      if (/^(xlink:)?href$|^src$/.test(name) && !/^(#|data:)/.test(value)) outside.push(`${el.name} ${name}="${value}"`);
    }
  }
  for (const match of css.matchAll(/url\(\s*['"]?([^)'"]+)/g)) if (!/^(#|data:)/.test(match[1])) outside.push(match[0]);
  if (/@import/.test(css)) outside.push('@import');
  assert.deepEqual(outside, []);
}

export function assertReferencesResolve(svg) {
  const elements = parseSvg(svg);
  const ids = new Set(elements.map((el) => el.attributes.id).filter(Boolean));
  const dangling = [];
  const check = (value, where) => {
    for (const match of value.matchAll(/url\(\s*['"]?#([^)'"]+)/g)) if (!ids.has(match[1])) dangling.push(`${where}: #${match[1]}`);
  };
  for (const el of elements) {
    for (const [name, value] of Object.entries(el.attributes)) {
      check(value, `${el.name} ${name}`);
      if (/^(xlink:)?href$/.test(name) && value.startsWith('#') && !ids.has(value.slice(1))) dangling.push(`${el.name} ${name}: ${value}`);
    }
  }
  check(styleOf(elements), 'style');
  assert.deepEqual(dangling, []);
}

// A face that is named but not embedded silently falls back to a system font.
export function assertFacesEmbedded(svg) {
  const css = styleOf(parseSvg(svg));
  const face = (body) => {
    const d = declarations(body);
    return d['font-family'] && d['font-weight'] ? `${d['font-family'].split(',')[0]} ${d['font-weight']}` : null;
  };
  const embedded = new Set(
    cssBlocks(css).filter((block) => block.prelude === '@font-face' && /src:\s*url\(data:font\/woff2;base64,/.test(block.body)).map((block) => face(block.body)),
  );
  const used = new Set(styleRules(css).map((rule) => face(rule.body)).filter(Boolean));
  assert.ok(used.size > 0, 'expected text styles that name a face and a weight');
  assert.deepEqual([...used].filter((name) => !embedded.has(name)), []);
}

// Nothing may depend on an animation to become visible.
export function assertCompleteAtRest(svg) {
  const elements = parseSvg(svg);
  const hides = /(^|;)\s*(opacity:\s*0(?![.\d])|visibility:\s*hidden|display:\s*none)/;
  const hiddenElements = elements.filter(
    (el) => el.attributes.opacity === '0' || el.attributes.visibility === 'hidden' || el.attributes.display === 'none' || hides.test(el.attributes.style ?? ''),
  );
  assert.deepEqual(hiddenElements.map((el) => el.name), []);
  const resting = cssBlocks(styleOf(elements)).filter((block) => !block.prelude.startsWith('@'));
  const hidingRules = resting.filter((rule) => hides.test(rule.body) || /stroke-dashoffset:\s*[1-9]/.test(rule.body));
  assert.deepEqual(hidingRules.map((rule) => rule.prelude), []);
}

export function assertStillForReducedMotion(svg) {
  const css = styleOf(parseSvg(svg));
  const reduced = cssBlocks(css).filter((block) => /^@media\s*\(prefers-reduced-motion:\s*reduce\)$/.test(block.prelude));
  assert.equal(reduced.length, 1);
  assert.match(reduced[0].body, /animation:\s*none\s*!important/);
}
