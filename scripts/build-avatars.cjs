// Draws the people's portraits as SVG in a soft 3D "memoji" style: Emirati men in kandura, ghutra and agal;
// Emirati women in sheila and abaya; other staff in their own dress.
// Run: node scripts/build-avatars.cjs  →  public/avatars/uae/<id>.svg (and points people.json at them).
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'avatars', 'uae');

const SKIN = { light: '#f6cfac', wheat: '#e9b48a', tan: '#d09468', brown: '#ad7449', deep: '#8a5534' };
const HAIR = { black: '#1d1512', brown: '#3b2a20', grey: '#9c958e' };
const IRIS = { brown: '#5b3a22', hazel: '#7a5a2e', dark: '#2e1d12', green: '#4f6b3a' };

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

// ---------- Shared parts ----------
const defs = ({ bg, skin, cloth, hair, accent }) => `<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(bg, 1.35)}"/><stop offset="1" stop-color="${bg}"/></linearGradient>
  <radialGradient id="skin" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="${shade(skin, 1.18)}"/><stop offset=".55" stop-color="${skin}"/><stop offset="1" stop-color="${shade(skin, 0.82)}"/></radialGradient>
  <linearGradient id="neck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(skin, 0.7)}"/><stop offset="1" stop-color="${shade(skin, 0.88)}"/></linearGradient>
  <linearGradient id="cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(cloth, 1.25)}"/><stop offset=".6" stop-color="${cloth}"/><stop offset="1" stop-color="${shade(cloth, 0.82)}"/></linearGradient>
  <linearGradient id="hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(hair, 1.35)}"/><stop offset="1" stop-color="${hair}"/></linearGradient>
  <radialGradient id="cheek"><stop offset="0" stop-color="#ff7d7d" stop-opacity=".45"/><stop offset="1" stop-color="#ff7d7d" stop-opacity="0"/></radialGradient>
  <linearGradient id="lip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d2605c"/><stop offset="1" stop-color="#a8403f"/></linearGradient>
  <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(accent, 1.3)}"/><stop offset=".5" stop-color="${accent}"/><stop offset="1" stop-color="${shade(accent, 1.3)}"/></linearGradient>
  <linearGradient id="agal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a4e"/><stop offset="1" stop-color="#0c0c0e"/></linearGradient>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
</defs>`;

const background = `<rect width="128" height="128" fill="url(#bg)"/><circle cx="34" cy="26" r="30" fill="#fff" opacity=".18"/>`;

const neck = `<path d="M54 74 H74 V94 Q64 100 54 94 Z" fill="url(#neck)"/>`;

const headShadow = `<ellipse cx="64" cy="96" rx="22" ry="6" fill="#000" opacity=".16" filter="url(#soft)"/>`;

const faceShape = (cy = 59, rx = 21.5, ry = 25) =>
  `<ellipse cx="64" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#skin)"/>` +
  `<ellipse cx="57" cy="${cy - 12}" rx="8" ry="5" fill="#fff" opacity=".16"/>`;

function eyes({ iris, brow, lashes = false, y = 58 }) {
  const eye = (x, dir) =>
    `<ellipse cx="${x}" cy="${y}" rx="4.8" ry="5.4" fill="#fff"/>` +
    `<circle cx="${x + 0.3}" cy="${y + 0.6}" r="3.5" fill="${iris}"/>` +
    `<circle cx="${x + 0.3}" cy="${y + 0.6}" r="1.8" fill="#120a06"/>` +
    `<circle cx="${x + 1.7}" cy="${y - 1}" r="1.25" fill="#fff"/><circle cx="${x - 1}" cy="${y + 2}" r=".55" fill="#fff" opacity=".9"/>` +
    `<path d="M${x - 5} ${y - 1.2} Q${x} ${y - 6.6} ${x + 5} ${y - 1.2}" stroke="#2a1a12" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
    (lashes ? `<path d="M${x + dir * 4.6} ${y - 2.2} l${dir * 2.4} -1.8 M${x + dir * 3.2} ${y - 4} l${dir * 1.6} -2.2" stroke="#2a1a12" stroke-width="1.3" stroke-linecap="round"/>` : '');
  const browW = lashes ? 2.2 : 3.1;
  return (
    eye(55, -1) +
    eye(73, 1) +
    `<path d="M48.5 ${y - 9} Q54.5 ${y - 13.5} 60.5 ${y - 10}" stroke="${brow}" stroke-width="${browW}" fill="none" stroke-linecap="round"/>` +
    `<path d="M67.5 ${y - 10} Q73.5 ${y - 13.5} 79.5 ${y - 9}" stroke="${brow}" stroke-width="${browW}" fill="none" stroke-linecap="round"/>`
  );
}

const nose = (skin, y = 64) =>
  `<path d="M62 ${y + 2} Q64 ${y + 4.6} 66.4 ${y + 2}" stroke="${shade(skin, 0.68)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
  `<ellipse cx="64.5" cy="${y - 1.5}" rx="1.6" ry="2.6" fill="#fff" opacity=".22"/>`;

const cheeks = (y = 67) => `<ellipse cx="50" cy="${y}" rx="6" ry="4" fill="url(#cheek)"/><ellipse cx="78" cy="${y}" rx="6" ry="4" fill="url(#cheek)"/>`;

const smile = (y = 73) =>
  `<path d="M56.5 ${y} Q64 ${y + 9} 71.5 ${y} Q64 ${y + 3} 56.5 ${y} Z" fill="#7d2523"/>` +
  `<path d="M58 ${y + 0.6} Q64 ${y + 3.2} 70 ${y + 0.6} L69.2 ${y + 2.2} Q64 ${y + 4.2} 58.8 ${y + 2.2} Z" fill="#fff"/>` +
  `<path d="M60 ${y + 5.2} Q64 ${y + 7} 68 ${y + 5.2}" stroke="#e46a6a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;

const lips = (y = 73.5) =>
  `<path d="M58 ${y} Q61 ${y - 2} 64 ${y - 0.6} Q67 ${y - 2} 70 ${y} Q64 ${y + 6.4} 58 ${y} Z" fill="url(#lip)"/>` +
  `<ellipse cx="65" cy="${y + 2}" rx="2" ry=".8" fill="#fff" opacity=".35"/>`;

const glasses = (y = 58) =>
  `<g fill="#ffffff" fill-opacity=".14" stroke="#262628" stroke-width="2"><rect x="47" y="${y - 6.5}" width="16" height="13" rx="5"/><rect x="65" y="${y - 6.5}" width="16" height="13" rx="5"/></g>` +
  `<path d="M63 ${y - 2} Q64 ${y - 3.6} 65 ${y - 2}" stroke="#262628" stroke-width="2" fill="none"/>` +
  `<path d="M49 ${y - 4} l4 -1.4" stroke="#fff" stroke-width="1.2" opacity=".6" stroke-linecap="round"/><path d="M67 ${y - 4} l4 -1.4" stroke="#fff" stroke-width="1.2" opacity=".6" stroke-linecap="round"/>`;

const BEARD = {
  full: () =>
    `<path d="M42.5 58 C42 84 52 95 64 95 C76 95 86 84 85.5 58 C83 71 78 80 64 80.5 C50 80 45 71 42.5 58 Z" fill="url(#hair)"/>` +
    `<path d="M53.5 70 Q59 66 64 68.4 Q69 66 74.5 70 Q69 72 64 70.8 Q59 72 53.5 70 Z" fill="url(#hair)"/>`,
  trim: () =>
    `<path d="M45 62 C46 82 54 89 64 89 C74 89 82 82 83 62 C80 73 75 79 64 79.5 C53 79 48 73 45 62 Z" fill="url(#hair)" opacity=".92"/>` +
    `<path d="M54.5 70 Q59 66.8 64 68.8 Q69 66.8 73.5 70 Q69 71.6 64 70.8 Q59 71.6 54.5 70 Z" fill="url(#hair)"/>`,
  goatee: () =>
    `<path d="M56.5 78.5 Q64 81.5 71.5 78.5 L69.6 87 Q64 90.5 58.4 87 Z" fill="url(#hair)"/>` +
    `<path d="M54.5 70 Q59 66.8 64 68.8 Q69 66.8 73.5 70 Q69 71.6 64 70.8 Q59 71.6 54.5 70 Z" fill="url(#hair)"/>`,
  stubble: () =>
    `<path d="M44 60 C44 82 54 90 64 90 C74 90 84 82 84 60 C81 72 76 79 64 79.5 C52 79 47 72 44 60 Z" fill="url(#hair)" opacity=".28"/>` +
    `<path d="M55 70 Q59.5 67.4 64 69 Q68.5 67.4 73 70 Q68.5 71.4 64 70.8 Q59.5 71.4 55 70 Z" fill="url(#hair)" opacity=".75"/>`,
  moustache: () => `<path d="M53.5 70 Q59 66 64 68.4 Q69 66 74.5 70 Q69 72 64 70.8 Q59 72 53.5 70 Z" fill="url(#hair)"/>`,
};

// ---------- Figures ----------

/** Kandura, ghutra and agal. */
function emiratiMan(p) {
  return [
    defs({ ...p, cloth: '#f4f4ef', accent: '#d9d9d2' }),
    background,
    // Kandura with its collar and tarboosha.
    `<path d="M8 128 C10 106 30 95 50 91 L78 91 C98 95 118 106 120 128 Z" fill="url(#cloth)"/>`,
    `<path d="M30 112 C34 118 36 124 36 128 M98 112 C94 118 92 124 92 128" stroke="#d6d6cf" stroke-width="1.4" fill="none"/>`,
    headShadow,
    neck,
    `<path d="M55 92 Q64 98 73 92" stroke="#e2e2db" stroke-width="2" fill="none"/>`,
    `<path d="M64 97 V116" stroke="#cfcfc8" stroke-width="1.8"/><ellipse cx="64" cy="119.5" rx="2.6" ry="4" fill="#cfcfc8"/>`,
    // Ghutra behind the face, falling on the shoulders, with folds.
    `<path d="M64 20 C37 20 29 41 32 62 C34 80 27 94 14 112 C29 111 42 104 49 95 C51 89 52 84 52 80 L76 80 C76 84 77 89 79 95 C86 104 99 111 114 112 C101 94 94 80 96 62 C99 41 91 20 64 20 Z" fill="url(#cloth)"/>`,
    `<path d="M38 70 C37 84 31 96 22 106 M90 70 C91 84 97 96 106 106 M44 82 C44 90 41 96 36 101 M84 82 C84 90 87 96 92 101" stroke="#d8d8d1" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
    `<path d="M41 50 C38 60 40 72 46 80" stroke="#000" stroke-opacity=".08" stroke-width="6" fill="none"/><path d="M87 50 C90 60 88 72 82 80" stroke="#000" stroke-opacity=".08" stroke-width="6" fill="none"/>`,
    faceShape(),
    cheeks(),
    eyes({ iris: p.iris, brow: p.hair }),
    nose(p.skin),
    p.beard ? BEARD[p.beard]() : '',
    smile(),
    p.specs ? glasses() : '',
    // The ghutra's edge over the forehead, then the agal.
    `<path d="M40 51 C41 32 51 26 64 26 C77 26 87 32 88 51 C82 41 74 38 64 38 C54 38 46 41 40 51 Z" fill="url(#cloth)"/>`,
    `<path d="M44 46 C50 40 57 38.6 64 38.6 C71 38.6 78 40 84 46" stroke="#000" stroke-opacity=".07" stroke-width="3" fill="none"/>`,
    `<path d="M39.5 37 Q64 23 88.5 37" stroke="url(#agal)" stroke-width="4.6" stroke-linecap="round" fill="none"/>`,
    `<path d="M40.5 43.5 Q64 29.5 87.5 43.5" stroke="url(#agal)" stroke-width="4.6" stroke-linecap="round" fill="none"/>`,
    `<path d="M48 33 Q64 26 80 33 M49 39.5 Q64 32.5 79 39.5" stroke="#fff" stroke-opacity=".28" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
  ].join('');
}

/** Sheila and abaya, with a thin coloured, embroidered trim. */
function emiratiWoman(p) {
  return [
    defs({ ...p, hair: '#1d1512', cloth: p.cover ?? '#1c1c22', accent: p.trim }),
    background,
    `<path d="M8 128 C11 106 30 94 50 91 L78 91 C98 94 117 106 120 128 Z" fill="url(#cloth)"/>`,
    `<path d="M52 128 L56 100 M76 128 L72 100" stroke="url(#accent)" stroke-width="2.2" opacity=".9"/>`,
    headShadow,
    // The sheila: behind the face, down to the shoulders, with a sheen.
    `<path d="M64 19 C37 19 30 43 32 64 C33 83 26 99 16 115 L112 115 C102 99 95 83 96 64 C98 43 91 19 64 19 Z" fill="url(#cloth)"/>`,
    `<path d="M44 26 C36 36 34 52 36 66" stroke="#fff" stroke-opacity=".1" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    `<path d="M30 100 C40 108 52 110 64 110 C76 110 88 108 98 100" stroke="#000" stroke-opacity=".25" stroke-width="2" fill="none"/>`,
    faceShape(61, 20, 23.5),
    cheeks(69),
    eyes({ iris: p.iris, brow: '#2a1a12', lashes: true, y: 60 }),
    nose(p.skin, 66),
    lips(75.5),
    p.specs ? glasses(60) : '',
    // The sheila framing the face, and its trim.
    `<path d="M43.5 58 C43.5 38 53 30.5 64 30.5 C75 30.5 84.5 38 84.5 58 C80.5 46.5 72.5 42 64 42 C55.5 42 47.5 46.5 43.5 58 Z" fill="url(#cloth)"/>`,
    `<path d="M44 66 C46 84 55 90 64 90 C73 90 82 84 84 66 C83 88 75 98 64 98 C53 98 45 88 44 66 Z" fill="url(#cloth)"/>`,
    `<path d="M44.6 59 C45 40 54.5 33 64 33 C73.5 33 83 40 83.4 59" stroke="url(#accent)" stroke-width="2" fill="none"/>`,
    `<path d="M50 39.5 l2 1.6 M56 36 l1.6 2 M64 34.6 v2.4 M72 36 l-1.6 2 M78 39.5 l-2 1.6" stroke="url(#accent)" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>`,
  ].join('');
}

/** A woman in a coloured hijab and a blouse. */
function hijabWoman(p) {
  return [
    defs({ ...p, hair: '#3b2a20', cloth: p.scarf, accent: p.top }),
    background,
    `<path d="M8 128 C11 106 30 95 50 92 L78 92 C98 95 117 106 120 128 Z" fill="url(#accent)"/>`,
    headShadow,
    `<path d="M64 20 C38 20 31 43 33 63 C34 80 30 93 25 104 L103 104 C98 93 94 80 95 63 C97 43 90 20 64 20 Z" fill="url(#cloth)"/>`,
    `<path d="M44 26 C36 36 35 52 37 66" stroke="#fff" stroke-opacity=".18" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    faceShape(61, 20, 23.5),
    cheeks(69),
    eyes({ iris: p.iris, brow: '#3b2a20', lashes: true, y: 60 }),
    nose(p.skin, 66),
    lips(75.5),
    `<path d="M43.5 58 C43.5 38 53 30.5 64 30.5 C75 30.5 84.5 38 84.5 58 C80.5 46.5 72.5 42 64 42 C55.5 42 47.5 46.5 43.5 58 Z" fill="url(#cloth)"/>`,
    `<path d="M44 66 C46 84 55 90 64 90 C73 90 82 84 84 66 C83 90 75 101 64 101 C53 101 45 90 44 66 Z" fill="url(#cloth)"/>`,
    `<path d="M48 92 C56 98 72 98 80 92" stroke="#000" stroke-opacity=".12" stroke-width="2" fill="none"/>`,
  ].join('');
}

/** A man with styled short hair, in a collared shirt. */
function shirtMan(p) {
  return [
    defs({ ...p, cloth: p.shirt, accent: '#ffffff' }),
    background,
    `<path d="M8 128 C10 106 30 95 50 91 L78 91 C98 95 118 106 120 128 Z" fill="url(#cloth)"/>`,
    headShadow,
    neck,
    `<path d="M51 90 L64 104 L77 90 L73 86 L64 96 L55 86 Z" fill="#fff"/>`,
    `<circle cx="64" cy="110" r="1.5" fill="#fff" opacity=".8"/><circle cx="64" cy="119" r="1.5" fill="#fff" opacity=".8"/>`,
    `<ellipse cx="42.6" cy="61" rx="4.4" ry="6.4" fill="${shade(p.skin, 0.9)}"/><ellipse cx="85.4" cy="61" rx="4.4" ry="6.4" fill="${shade(p.skin, 0.9)}"/>`,
    faceShape(),
    `<path d="M42.5 58 C38 32 52 22 66 23 C82 24 91 35 85.5 58 C84 46 79 39.5 70 38 C62 37 56 41 52 37 C49 44 45 49 42.5 58 Z" fill="url(#hair)"/>`,
    `<path d="M56 29 Q66 25 76 29" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    cheeks(),
    eyes({ iris: p.iris, brow: p.hair }),
    nose(p.skin),
    p.beard ? BEARD[p.beard]() : '',
    smile(),
    p.specs ? glasses() : '',
  ].join('');
}

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${body}</svg>\n`;

const PEOPLE = {
  'p-fatima': emiratiWoman({ skin: SKIN.wheat, iris: IRIS.brown, bg: '#bcd3fb', trim: '#d4af37', specs: true }),
  'p-khalid': emiratiMan({ skin: SKIN.tan, hair: HAIR.black, iris: IRIS.dark, beard: 'full', bg: '#b8e3c9' }),
  'p-noura': emiratiWoman({ skin: SKIN.light, iris: IRIS.brown, bg: '#c8f0e6', trim: '#2f6fb0', specs: true }),
  'p-saeed': emiratiMan({ skin: SKIN.tan, hair: HAIR.black, iris: IRIS.dark, beard: 'trim', bg: '#d6d0fb', specs: true }),
  'p-maitha': emiratiWoman({ skin: SKIN.tan, iris: IRIS.hazel, bg: '#fbd6d6', trim: '#8a5cc4' }),
  'p-salem': emiratiMan({ skin: SKIN.brown, hair: HAIR.black, iris: IRIS.brown, beard: 'goatee', bg: '#fbe8c0' }),
  'p-omar': emiratiMan({ skin: SKIN.wheat, hair: HAIR.brown, iris: IRIS.hazel, beard: 'trim', bg: '#fbd2b0', specs: true }),
  'p-hamad': emiratiMan({ skin: SKIN.brown, hair: HAIR.grey, iris: IRIS.brown, beard: 'full', bg: '#c4dbe6' }),
  'p-mariam': emiratiWoman({ skin: SKIN.light, iris: IRIS.hazel, bg: '#e6c8f0', trim: '#b0284f' }),
  'p-ahmed': emiratiMan({ skin: SKIN.tan, hair: HAIR.black, iris: IRIS.brown, beard: 'goatee', bg: '#fbe3a0' }),
  'p-sara': hijabWoman({ skin: SKIN.light, iris: IRIS.green, bg: '#bfe6cf', scarf: '#9b6487', top: '#efe1d3' }),
  'p-rajesh': shirtMan({ skin: SKIN.brown, hair: HAIR.black, iris: IRIS.dark, beard: 'moustache', bg: '#bcd3fb', shirt: '#3f6fc4' }),
  'p-layla': emiratiWoman({ skin: SKIN.tan, iris: IRIS.brown, bg: '#fbd2b0', trim: '#2f8f74' }),
  'p-yousef': emiratiMan({ skin: SKIN.wheat, hair: HAIR.black, iris: IRIS.brown, beard: 'stubble', bg: '#e6c8f0' }),
  'p-hessa': emiratiWoman({ skin: SKIN.wheat, iris: IRIS.dark, bg: '#fbe3a0', trim: '#c08a3e', specs: true }),
  'p-iqbal': shirtMan({ skin: SKIN.tan, hair: HAIR.black, iris: IRIS.dark, beard: 'full', bg: '#c4dbe6', shirt: '#5e8a66' }),
  'p-aisha': emiratiWoman({ skin: SKIN.brown, iris: IRIS.dark, bg: '#b8e3c9', trim: '#5468c4' }),
};

fs.mkdirSync(OUT, { recursive: true });
for (const [id, body] of Object.entries(PEOPLE)) fs.writeFileSync(path.join(OUT, `${id.slice(2)}.svg`), svg(body));

// Point both languages' people at the pictures.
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
