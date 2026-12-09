// Draws the people's portraits as SVG: Emirati men in kandura, ghutra and agal; Emirati women in sheila and
// abaya; other staff in their own dress. Run: node scripts/build-avatars.cjs  →  public/avatars/uae/<id>.svg
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'avatars', 'uae');

const SKIN = { light: '#f1c9a5', wheat: '#e0ac83', tan: '#c98e63', brown: '#a86f4a', deep: '#8d5a3b' };
const HAIR = { black: '#1f1612', brown: '#3a2a20', grey: '#8a8580' };

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

const face = (skin, { rx = 19, ry = 23, cy = 61 } = {}) =>
  `<rect x="56" y="76" width="16" height="18" rx="6" fill="${shade(skin, 0.88)}"/>` +
  `<ellipse cx="64" cy="${cy}" rx="${rx}" ry="${ry}" fill="${skin}"/>`;

const eyes = (hair, { lashes = false } = {}) =>
  `<path d="M51 54 Q56 51 61 54 M67 54 Q72 51 77 54" stroke="${hair}" stroke-width="2.4" stroke-linecap="round" fill="none"/>` +
  `<ellipse cx="56" cy="60.5" rx="2.3" ry="2.7" fill="#2b1d16"/><ellipse cx="72" cy="60.5" rx="2.3" ry="2.7" fill="#2b1d16"/>` +
  `<circle cx="56.8" cy="59.6" r=".8" fill="#fff"/><circle cx="72.8" cy="59.6" r=".8" fill="#fff"/>` +
  (lashes ? `<path d="M52.6 58.4 L51 57 M75.4 58.4 L77 57" stroke="#2b1d16" stroke-width="1.4" stroke-linecap="round"/>` : '');

const nose = (skin) => `<path d="M64 62 Q62 67.5 65.5 68" stroke="${shade(skin, 0.78)}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;

const glasses = `<g fill="#ffffff" fill-opacity=".18" stroke="#2b2b2b" stroke-width="1.8"><rect x="48" y="55" width="13" height="10.5" rx="4"/><rect x="67" y="55" width="13" height="10.5" rx="4"/></g><path d="M61 59.5 Q64 57.5 67 59.5" stroke="#2b2b2b" stroke-width="1.6" fill="none"/>`;

const BEARD = {
  full: (c) =>
    `<path d="M45 60 C45 81 54 90 64 90 C74 90 83 81 83 60 C80 71 76 77 64 78 C52 77 48 71 45 60 Z" fill="${c}"/>` +
    `<path d="M55.5 70.5 Q64 66 72.5 70.5 Q64 73 55.5 70.5 Z" fill="${c}"/>`,
  trim: (c) =>
    `<path d="M47 64 C48 80 55 86 64 86 C73 86 80 80 81 64 C78 73 74 77 64 78 C54 77 50 73 47 64 Z" fill="${c}" opacity=".9"/>` +
    `<path d="M56 70.5 Q64 67 72 70.5 Q64 72.6 56 70.5 Z" fill="${c}"/>`,
  goatee: (c) =>
    `<path d="M57 76 Q64 79 71 76 L69 84 Q64 87 59 84 Z" fill="${c}"/>` +
    `<path d="M56 70.5 Q64 67 72 70.5 Q64 72.6 56 70.5 Z" fill="${c}"/>`,
  stubble: (c) =>
    `<path d="M46 62 C46 80 55 87 64 87 C73 87 82 80 82 62 C79 72 75 77 64 78 C53 77 49 72 46 62 Z" fill="${c}" opacity=".35"/>` +
    `<path d="M56 70.5 Q64 67.6 72 70.5 Q64 72.4 56 70.5 Z" fill="${c}" opacity=".7"/>`,
  moustache: (c) => `<path d="M55.5 70.5 Q64 66.4 72.5 70.5 Q64 73 55.5 70.5 Z" fill="${c}"/>`,
  none: () => '',
};

const mouth = (beard) =>
  beard === 'none'
    ? `<path d="M58.5 73.5 Q64 78 69.5 73.5" stroke="#9a4d3c" stroke-width="2" stroke-linecap="round" fill="none"/>`
    : `<path d="M59.5 74.5 Q64 77.5 68.5 74.5" stroke="#c46a55" stroke-width="2" stroke-linecap="round" fill="none"/>`;

/** Kandura, ghutra and agal. */
function emiratiMan({ skin, hair, beard, bg, specs }) {
  return [
    `<rect width="128" height="128" fill="${bg}"/>`,
    // Kandura and its tarboosha (the tassel at the collar).
    `<path d="M12 128 C14 106 32 96 50 92 L78 92 C96 96 114 106 116 128 Z" fill="#fbfbf8" stroke="#dcdcd4" stroke-width="1.2"/>`,
    `<path d="M64 94 V114" stroke="#d6d6ce" stroke-width="1.6"/><ellipse cx="64" cy="117" rx="2.2" ry="3.4" fill="#d6d6ce"/>`,
    // The ghutra behind the face, falling on both shoulders.
    `<path d="M64 25 C41 25 34 42 37 62 C39 78 33 92 22 110 C34 108 44 102 50 94 C52 88 52 82 52 78 L76 78 C76 82 76 88 78 94 C84 102 94 108 106 110 C95 92 89 78 91 62 C94 42 87 25 64 25 Z" fill="#ffffff" stroke="#d9d9d2" stroke-width="1.2"/>`,
    `<path d="M40 74 C38 86 33 96 27 105 M88 74 C90 86 95 96 101 105" stroke="#e4e4dd" stroke-width="1.4" fill="none"/>`,
    face(skin),
    eyes(hair),
    nose(skin),
    BEARD[beard](hair),
    mouth(beard),
    specs ? glasses : '',
    // The ghutra's edge over the forehead, then the black agal on top.
    `<path d="M43 54 C44 37 53 31 64 31 C75 31 84 37 85 54 C80 45 73 42 64 42 C55 42 48 45 43 54 Z" fill="#ffffff" stroke="#d9d9d2" stroke-width="1"/>`,
    `<path d="M41.5 39 Q64 27.5 86.5 39" stroke="#1b1b1b" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    `<path d="M42.5 44.5 Q64 33 85.5 44.5" stroke="#1b1b1b" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  ].join('');
}

/** Sheila and abaya, with a thin coloured trim at the sheila's edge. */
function emiratiWoman({ skin, bg, trim, specs, cover = '#17171b' }) {
  const brows = '#2b1d16';
  return [
    `<rect width="128" height="128" fill="${bg}"/>`,
    `<path d="M10 128 C13 106 31 95 50 92 L78 92 C97 95 115 106 118 128 Z" fill="#121216"/>`,
    `<path d="M64 23 C40 23 33 44 35 64 C36 82 29 98 20 114 L108 114 C99 98 92 82 93 64 C95 44 88 23 64 23 Z" fill="${cover}"/>`,
    `<path d="M50 96 C56 101 72 101 78 96" stroke="${trim}" stroke-width="1.6" fill="none" opacity=".85"/>`,
    face(skin, { rx: 17.5, ry: 21.5, cy: 62 }),
    `<circle cx="53" cy="68" r="3.6" fill="#e86f6f" opacity=".18"/><circle cx="75" cy="68" r="3.6" fill="#e86f6f" opacity=".18"/>`,
    eyes(brows, { lashes: true }),
    nose(skin),
    `<path d="M59 73.6 Q64 76.2 69 73.6 Q64 79.4 59 73.6 Z" fill="#c45e5a"/>`,
    specs ? glasses : '',
    // The sheila framing the face: over the forehead and under the chin.
    `<path d="M45.5 57 C45.5 40 54 33 64 33 C74 33 82.5 40 82.5 57 C79 47 72 43.5 64 43.5 C56 43.5 49 47 45.5 57 Z" fill="${cover}"/>`,
    `<path d="M46 66 C48 82 56 87 64 87 C72 87 80 82 82 66 C81 86 74 95 64 95 C54 95 47 86 46 66 Z" fill="${cover}"/>`,
    `<path d="M46.6 58 C47 42 55.5 35.6 64 35.6 C72.5 35.6 81 42 81.4 58" stroke="${trim}" stroke-width="1.6" fill="none" opacity=".9"/>`,
  ].join('');
}

/** A woman in a coloured hijab and a blouse. */
function hijabWoman({ skin, bg, scarf, top }) {
  return [
    `<rect width="128" height="128" fill="${bg}"/>`,
    `<path d="M12 128 C14 106 32 96 50 92 L78 92 C96 96 114 106 116 128 Z" fill="${top}"/>`,
    `<path d="M64 24 C41 24 34 44 36 63 C37 80 33 92 28 102 L100 102 C95 92 91 80 92 63 C94 44 87 24 64 24 Z" fill="${scarf}"/>`,
    face(skin, { rx: 17.5, ry: 21.5, cy: 62 }),
    `<circle cx="53" cy="68" r="3.6" fill="#e86f6f" opacity=".18"/><circle cx="75" cy="68" r="3.6" fill="#e86f6f" opacity=".18"/>`,
    eyes('#3a2a20', { lashes: true }),
    nose(skin),
    `<path d="M59 73.6 Q64 76.2 69 73.6 Q64 79.4 59 73.6 Z" fill="#c45e5a"/>`,
    `<path d="M45.5 57 C45.5 40 54 33 64 33 C74 33 82.5 40 82.5 57 C79 47 72 43.5 64 43.5 C56 43.5 49 47 45.5 57 Z" fill="${scarf}"/>`,
    `<path d="M46 66 C48 82 56 87 64 87 C72 87 80 82 82 66 C81 88 74 98 64 98 C54 98 47 88 46 66 Z" fill="${shade(scarf, 0.9)}"/>`,
  ].join('');
}

/** A man with short hair, in a collared shirt. */
function shirtMan({ skin, hair, beard, bg, shirt, specs }) {
  return [
    `<rect width="128" height="128" fill="${bg}"/>`,
    `<path d="M12 128 C14 106 32 96 50 92 L78 92 C96 96 114 106 116 128 Z" fill="${shirt}"/>`,
    `<path d="M52 91 L64 104 L76 91 L72 88 L64 96 L56 88 Z" fill="#ffffff" opacity=".92"/>`,
    `<ellipse cx="44.5" cy="62" rx="4" ry="6" fill="${shade(skin, 0.92)}"/><ellipse cx="83.5" cy="62" rx="4" ry="6" fill="${shade(skin, 0.92)}"/>`,
    face(skin),
    `<path d="M44 58 C41 36 52 28 65 28 C79 28 88 37 84 58 C83 47 78 41 68 40 C58 40 50 44 44 58 Z" fill="${hair}"/>`,
    eyes(hair),
    nose(skin),
    BEARD[beard](hair),
    mouth(beard),
    specs ? glasses : '',
  ].join('');
}

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${body}</svg>\n`;

const PEOPLE = {
  'p-fatima': emiratiWoman({ skin: SKIN.wheat, bg: '#dbe8ff', trim: '#c9a227', specs: true }),
  'p-khalid': emiratiMan({ skin: SKIN.tan, hair: HAIR.black, beard: 'full', bg: '#e2f4ea' }),
  'p-omar': emiratiMan({ skin: SKIN.wheat, hair: HAIR.brown, beard: 'trim', bg: '#fde7d3', specs: true }),
  'p-hamad': emiratiMan({ skin: SKIN.brown, hair: HAIR.grey, beard: 'full', bg: '#e3eef3' }),
  'p-mariam': emiratiWoman({ skin: SKIN.light, bg: '#f3e3f7', trim: '#8a1538' }),
  'p-ahmed': emiratiMan({ skin: SKIN.tan, hair: HAIR.black, beard: 'goatee', bg: '#fff1c9' }),
  'p-sara': hijabWoman({ skin: SKIN.light, bg: '#e2f4ea', scarf: '#8c5a7a', top: '#e8d7c9' }),
  'p-rajesh': shirtMan({ skin: SKIN.brown, hair: HAIR.black, beard: 'moustache', bg: '#dbe8ff', shirt: '#4a78c2' }),
  'p-layla': emiratiWoman({ skin: SKIN.tan, bg: '#fde7d3', trim: '#2f6f5e' }),
  'p-yousef': emiratiMan({ skin: SKIN.wheat, hair: HAIR.black, beard: 'stubble', bg: '#f3e3f7' }),
  'p-hessa': emiratiWoman({ skin: SKIN.wheat, bg: '#fff1c9', trim: '#b08d57', specs: true }),
  'p-iqbal': shirtMan({ skin: SKIN.tan, hair: HAIR.black, beard: 'full', bg: '#e3eef3', shirt: '#6b8f71' }),
  'p-aisha': emiratiWoman({ skin: SKIN.brown, bg: '#e2f4ea', trim: '#5b6fb3' }),
};

fs.mkdirSync(OUT, { recursive: true });
for (const [id, body] of Object.entries(PEOPLE)) fs.writeFileSync(path.join(OUT, `${id.slice(2)}.svg`), svg(body));

// Point both languages' people at the new pictures.
for (const lang of ['en', 'ar']) {
  const file = path.join(__dirname, '..', 'public', 'data', lang, 'people.json');
  let text = fs.readFileSync(file, 'utf8');
  for (const id of Object.keys(PEOPLE)) {
    const re = new RegExp(`("id":\\s*"${id}"[\\s\\S]*?"avatar":\\s*")[^"]*(")`);
    text = text.replace(re, `$1avatars/uae/${id.slice(2)}.svg$2`);
  }
  fs.writeFileSync(file, text);
}
console.log(`${Object.keys(PEOPLE).length} portraits written to ${OUT}`);
