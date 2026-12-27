// La trousse à dessin : des formes plates à deux tons, avec un reflet et une tranche plus sombre.
// Tout est du SVG écrit par le code, puis transformé en image par sharp.
const fs = require('fs');
const os = require('os');
const path = require('path');

// La police des titres vient des paquets de l'app : pas besoin de l'installer sur l'ordinateur. À faire avant de charger sharp.
const POLICES = path.join(__dirname, '../node_modules/@expo-google-fonts/sofia-sans-extra-condensed/900Black');
const REGLAGE = path.join(os.tmpdir(), 'studio-polices.conf');
fs.writeFileSync(REGLAGE, `<?xml version="1.0"?><fontconfig><dir>${POLICES}</dir><cachedir>${os.tmpdir()}/studio-polices</cachedir></fontconfig>`);
process.env.FONTCONFIG_FILE = REGLAGE;

const sharp = require('sharp');

const SORTIE = path.join(__dirname, '../assets/images/rendus');
const n = (x) => Math.round(x * 100) / 100;

const el = (nom, attrs, dedans = '') => `<${nom} ${Object.entries(attrs).filter(([, v]) => v !== undefined).map(([k, v]) => `${k.replace(/[A-Z]/g, (l) => '-' + l.toLowerCase())}="${typeof v === 'number' ? n(v) : v}"`).join(' ')}${dedans ? `>${dedans}</${nom}>` : '/>'}`;
const oeuf = (cx, cy, rx, ry, fill, o = {}) => el('ellipse', { cx, cy, rx, ry, fill, ...o });
const rond = (cx, cy, r, fill, o = {}) => oeuf(cx, cy, r, r, fill, o);
const rect = (x, y, w, h, r, fill, o = {}) => el('rect', { x, y, width: w, height: h, rx: Math.min(r, w / 2, h / 2), fill, ...o });
const forme = (d, fill, o = {}) => el('path', { d, fill, ...o });
const trait = (d, stroke, l, o = {}) => el('path', { d, fill: 'none', stroke, strokeWidth: l, strokeLinecap: 'round', strokeLinejoin: 'round', ...o });
const groupe = (dedans, transform, o = {}) => el('g', { transform, ...o }, dedans || ' ');
const en = (x, y, k, dedans, rot = 0) => groupe(dedans, `translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(k)})`);
const ombre = (cx, cy, rx, ry = rx * 0.32, o = 0.16) => oeuf(cx, cy, rx, ry, '#0B1240', { opacity: o });
const texte = (t, x, y, taille, fill, o = {}) => el('text', { x, y, fontSize: taille, fill, textAnchor: 'middle', fontFamily: 'Sofia Sans Extra Condensed', fontWeight: 900, ...o }, t);

let numero = 0;
/** Dessine `dedans` seulement à l'intérieur de `contour`. */
const decoupe = (contour, dedans) => { const id = `c${numero++}`; return `<clipPath id="${id}">${contour}</clipPath>` + groupe(dedans, undefined, { clipPath: `url(#${id})` }); };
/** Une forme pleine avec son ombre en bas et son reflet, sans dépasser. */
const relief = (contour, ...tons) => contour + decoupe(contour, tons.join(''));

/** Un hasard toujours pareil : la même graine redonne le même dessin. */
const hasard = (graine) => { let s = graine * 7919 + 17; return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); }; };

/** `l`, `h` : le cadre en unités de dessin. `px` : la largeur de l'image. */
async function enregistrer(nom, l, h, px, dedans, { dossier = SORTIE, png = false, taille } = {}) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${Math.round((px * h) / l)}" viewBox="0 0 ${n(l)} ${n(h)}">${dedans}</svg>`;
  let im = sharp(Buffer.from(svg));
  if (taille) im = im.resize(taille, taille);
  await (png ? im.png() : im.webp({ quality: 90 })).toFile(path.join(dossier, `${nom}.${png ? 'png' : 'webp'}`));
}

module.exports = { oeuf, rond, rect, forme, trait, groupe, en, ombre, texte, decoupe, relief, hasard, enregistrer, n };
