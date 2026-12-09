// README.md: the sheet, then one clickable tab per reference. GitHub strips
// styles and scripts from a README, so layout is plain attributes only.
import { esc } from './svg.mjs';

const sentence = (list) => list.join(', ');

export function renderReadme(p) {
  const alt =
    `Engineering drawing of ${p.fullName}: ${sentence(p.roles).toLowerCase()}. ` +
    `Fig. 1, process flow: ${sentence(p.flow.map((step) => step.label.toLowerCase()))}, then repeat. ` +
    `Bill of materials: ${p.bom.map((row) => `${row.group} (${sentence(row.parts)})`).join('; ')}. ` +
    'Fig. 2, a white rabbit. ' +
    `General notes: ${p.notes.join(' ')} ` +
    `Title: ${p.titleBlock.title}. Location: ${p.titleBlock.location}. On GitHub since ${p.titleBlock.since}.`;
  const tabs = p.references
    .map((ref) => `  <a href="${esc(ref.url)}"><img src="./assets/${esc(ref.file)}" width="32%" alt="${esc(ref.title ?? ref.label)}" /></a>`)
    .join('\n');
  return `<a href="${esc(p.site)}"><img src="./assets/sheet.svg" width="100%" alt="${esc(alt)}" /></a>\n\n<p align="center">\n${tabs}\n</p>\n`;
}
