// Everything the sheet says. Edit here, then run `npm run build`.
export const PROFILE = {
  name: 'KAZIM ANIL AYDIN',
  // As written in running text (the README's text alternative).
  fullName: 'Kazım Anıl Aydın',
  // Where a click on the sheet goes.
  site: 'https://kazimanilaydin.github.io',
  roles: ['ENGINEER', 'DEVELOPER', 'THINKER'],
  // Red-pencil remarks written on the drawing: one beside the name, one under the notes.
  pencil: {
    identity: 'think first, then do.',
    rabbit: 'follow the white rabbit (fig. 2)',
  },
  // Fig. 1: the steps of the loop, each drawn with an ASME flow process chart symbol.
  flow: [
    { label: 'THINK', symbol: 'inspection' },
    { label: 'DESIGN', symbol: 'operation' },
    { label: 'BUILD', symbol: 'combined' },
    { label: 'SHIP', symbol: 'transport' },
    { label: 'LEARN', symbol: 'storage' },
  ],
  bom: [
    { group: 'Frontend', parts: ['JavaScript', 'TypeScript', 'Vue', 'Nuxt', 'React'] },
    { group: 'Backend', parts: ['Node.js', 'Express', 'Python', 'Flask', 'Go'] },
    { group: 'Data', parts: ['MySQL', 'PostgreSQL', 'MongoDB', 'R', 'Jupyter'] },
    { group: 'Systems', parts: ['macOS', 'Windows', 'Linux', 'Git', 'Bash'] },
  ],
  notes: [
    'FIELD: INDUSTRIAL ENGINEERING.',
    'EDUCATION: ORDU, ONDOKUZ MAYIS, AMASYA AND VILNIUS UNIVERSITIES.',
    'INTERESTS: AI, DATA MINING, ROBOTICS, CRYPTOGRAPHY, ELECTRONICS.',
    'OFF DUTY: RAP AND HIP-HOP, SCI-FI FILMS, TRAVEL, NATURE AND THE SEASIDE.',
  ],
  titleBlock: {
    title: 'THINK & DO',
    drawnBy: 'K. A. AYDIN',
    location: 'TÜRKİYE',
    drawingNo: 'KAA-01',
    since: '2016',
    sheet: '1 OF 1',
    revision: 'A',
  },
  // Each reference is named in the title block and is a clickable tab under the sheet.
  references: [
    { label: 'LINKEDIN', title: 'LinkedIn', url: 'https://www.linkedin.com/in/kazimanilaydin', file: 'ref-linkedin.svg' },
    { label: 'MEDIUM', title: 'Medium', url: 'https://medium.com/@kazimanilaydin', file: 'ref-medium.svg' },
    { label: 'WEBSITE', title: 'Website', url: 'https://kazimanilaydin.github.io', file: 'ref-website.svg' },
  ],
};
