// Ce qui est posé sur la route : les cases, le ravito, l'arche, le panneau, le cadeau et les nuages.
// Les cadres (largeur × hauteur, en centièmes d'unité) sont repris dans src/features/carte.
const O = require('./objets.cjs');
const { oeuf, rond, rect, forme, trait, groupe, en, ombre, texte, decoupe, enregistrer } = require('./crayon.cjs');
const { BLANC, NUIT, CORAIL, CORAIL2, JAUNE, JAUNE2, BLEU, BLEU2 } = O;

/** Un gros bouton couché sur la route : une tranche épaisse, un dessus, un reflet. */
function bouton({ r = 92, dessus, tranche, clair, anneau }) {
  const k = 0.77, h = 30, cy = 97;
  const plat = (y, rr, c, o) => oeuf(130, y, rr, rr * k, c, o);
  return ombre(130, cy + h + 10, r + 8, (r + 8) * k, 0.2) + plat(cy + h, r, tranche) + rect(130 - r, cy, 2 * r, h, 0, tranche) + plat(cy, r, dessus)
    + decoupe(plat(cy, r, BLANC), oeuf(130, cy + 9, r, r * k, clair ?? BLANC, { opacity: 0 }) + oeuf(130 - r * 0.1, cy - r * 0.62, r * 0.86, r * 0.3, BLANC, { opacity: 0.2 }))
    + plat(cy, r - 9, 'none', { stroke: anneau, strokeWidth: 6, opacity: 0.55 });
}
const CASES = {
  avenir: { dessus: BLANC, tranche: '#B9BFE2', anneau: '#D5DAF3' },
  faite: { dessus: BLEU, tranche: '#1F2BB4', anneau: '#9AA8FF' },
  sautee: { dessus: '#A9AECB', tranche: '#7E84A8', anneau: '#D3D7EA' },
  encours: { r: 112, dessus: BLEU, tranche: '#1F2BB4', anneau: BLANC },
  objectif: { r: 112, dessus: JAUNE, tranche: '#C58A00', anneau: '#FFF0B8' },
};

/** Le stand du ravito : 520 × 471, le sol à 397 du haut. `allume` : ouvert, en couleurs. `guirlande` : les lumières brillent. */
function ravito(allume, guirlande = allume) {
  const [toit, toit2, bois, bois2, nappe, poteau] = allume ? [CORAIL, BLANC, '#FFC98F', '#E5A061', BLEU, '#7A4630'] : ['#8E93B5', '#C6CADF', '#BFC3D8', '#9CA1BE', '#7E84A8', '#6A6F92'];
  const store = Array.from({ length: 8 }, (_, i) => forme(`M${36 + i * 56} 96L${20 + i * 60} 176v18q30 26 60 0v-18L${92 + i * 56} 96Z`, i % 2 ? toit2 : toit)).join('');
  const boisson = (x, c) => rect(x, 262, 20, 28, 5, allume ? c : '#A9AECB') + rect(x, 262, 20, 8, 3, BLANC, { opacity: 0.6 });
  return ombre(260, 402, 236, 30, 0.2) + rect(48, 150, 16, 250, 5, poteau) + rect(456, 150, 16, 250, 5, poteau)
    + (guirlande ? oeuf(260, 230, 190, 90, '#FFE48A', { opacity: 0.45 }) : '')
    + rect(38, 286, 444, 26, 9, bois) + rect(38, 302, 444, 12, 6, bois2) + rect(52, 312, 416, 88, 6, nappe) + (allume ? rect(52, 312, 416, 88, 6, BLEU2, { opacity: 0.0 }) : '')
    + forme('M52 312h416v18q-26 22 -52 0t-52 0t-52 0t-52 0t-52 0t-52 0t-52 0t-52 0Z', allume ? '#7E90FF' : '#A9AECB')
    + [80, 108, 136].map((x, i) => boisson(x, ['#7FF0D0', '#FF86B4', '#7FF0D0'][i])).join('')
    // Bananes, gourde, pastèque
    + (allume ? forme('M196 282Q214 262 206 246Q240 262 222 288Q206 296 196 282Z', JAUNE) + forme('M214 286Q236 264 230 248Q262 268 240 290Q224 298 214 286Z', JAUNE2) + forme('M286 290Q290 250 326 250Q362 250 366 290Z', '#2BB790') + forme('M295 290Q298 260 326 260Q354 260 357 290Z', CORAIL) + [312, 326, 340].map((x) => oeuf(x, 278, 2.6, 4, NUIT)).join('') : '')
    + rect(396, 246, 26, 44, 8, allume ? '#A88BFF' : '#A9AECB') + rect(402, 236, 14, 12, 4, allume ? NUIT : '#7E84A8')
    + store + rect(30, 84, 460, 18, 8, allume ? CORAIL2 : '#6A6F92')
    + rect(136, 18, 248, 74, 16, allume ? JAUNE2 : '#6A6F92') + rect(136, 12, 248, 70, 16, allume ? JAUNE : '#9CA1BE') + texte('RAVITO', 260, 68, 66, allume ? NUIT : '#E4E6F2')
    + trait('M56 200Q160 246 260 206T464 200', allume ? '#7A4630' : '#6A6F92', 4) + [[92, 214], [146, 224], [200, 220], [254, 209], [308, 200], [362, 200], [416, 205]].map(([x, y], i) => (guirlande ? rond(x, y + 8, 18, '#FFE48A', { opacity: 0.6 }) : '') + rond(x, y + 8, 9, guirlande ? [JAUNE, '#FF86B4', '#7FF0D0'][i % 3] : '#C6CADF')).join('');
}

/** L'arche gonflable de l'arrivée : 600 × 505, le sol à 425 du haut. */
function arche() {
  const jambe = (x) => ombre(x, 430, 62, 16, 0.22) + rect(x - 44, 90, 88, 344, 34, CORAIL) + rect(x + 14, 100, 30, 330, 15, CORAIL2) + [150, 230, 310].map((y) => rect(x - 44, y, 88, 38, 0, BLANC) + rect(x + 14, y, 30, 38, 0, '#D5DAF3')).join('') + rect(x - 54, 402, 108, 36, 14, NUIT);
  const damier = Array.from({ length: 2 }, (_, j) => Array.from({ length: 24 }, (_, i) => ((i + j) % 2 ? '' : rect(60 + i * 20, 128 + j * 20, 20, 20, 0, NUIT))).join('')).join('');
  return jambe(74) + jambe(526) + rect(22, 20, 556, 152, 44, CORAIL) + rect(22, 110, 556, 62, 30, CORAIL2) + rect(50, 36, 500, 134, 14, BLANC) + texte('ARRIVÉE', 300, 119, 104, NUIT) + rect(60, 128, 480, 40, 0, BLANC) + damier
    + trait('M60 44Q90 30 130 30', BLANC, 9, { opacity: 0.5 }) + [[80, 8], [300, 2], [520, 8]].map(([x, y]) => rond(x, y + 12, 12, JAUNE)).join('');
}

/** Le panneau d'entrée d'un décor : 330 × 300. Le nom est écrit par l'app sur la planche (de 22 à 122 depuis le haut). */
const panneau = () => ombre(165, 284, 120, 14, 0.2) + rect(66, 90, 20, 196, 6, '#7A4630') + rect(244, 90, 20, 196, 6, '#7A4630') + rect(12, 26, 306, 108, 22, '#1F2BB4') + rect(12, 16, 306, 108, 22, BLEU) + rect(22, 26, 286, 88, 14, 'none', { stroke: BLANC, strokeWidth: 5 }) + [[76, 292, 18], [254, 292, 16]].map(([x, y, r]) => en(x, y - 4, r / 24, O.caillou())).join('');

/** Le cadeau du ravito : 200 × 190. */
const cadeau = () => ombre(100, 176, 76, 12, 0.22) + rect(32, 84, 136, 94, 12, BLEU) + rect(32, 150, 136, 28, 12, BLEU2) + rect(86, 84, 28, 94, 0, JAUNE) + rect(22, 58, 156, 38, 11, '#5B6CFF') + rect(22, 82, 156, 14, 7, BLEU2) + rect(84, 58, 32, 38, 0, JAUNE) + forme('M100 58Q56 62 52 34Q56 8 84 26Q98 38 100 58Q102 38 116 26Q144 8 148 34Q144 62 100 58Z', JAUNE) + forme('M94 52Q70 52 68 36Q72 26 84 36Q92 44 94 52ZM106 52Q130 52 132 36Q128 26 116 36Q108 44 106 52Z', JAUNE2);

const nuage = (c = BLANC, o = '#D9DEFA') => { const b = [[58, 104, 42], [112, 74, 54], [178, 66, 50], [234, 100, 44]]; return b.map(([x, y, r]) => rond(x, y, r, o)).join('') + rect(20, 98, 256, 48, 24, o) + decoupe(b.map(([x, y, r]) => rond(x, y, r, c)).join('') + rect(20, 98, 256, 48, 24, c), groupe(b.map(([x, y, r]) => rond(x, y, r, c)).join('') + rect(20, 88, 256, 44, 22, c), 'translate(-5 -10)')); };

/** Le banc de nuages qui cache la suite : 1040 × 481. Tout le haut est d'une seule couleur, celle de SCENE.nuages. */
function nuages() {
  const F = '#F1F2FC';
  const rangee = (y, r, c, dec, pas) => Array.from({ length: Math.ceil(1200 / pas) + 1 }, (_, i) => rond(-60 + dec + i * pas, y + (i % 2 ? 22 : -8), r + (i % 3) * 13, c)).join('');
  return rangee(330, 78, '#B9C2F2', 40, 122) + rangee(292, 84, '#D3DAFA', -14, 130) + rangee(240, 86, '#E4E8FD', 46, 128) + rect(-10, -10, 1060, 214, 0, F) + rangee(178, 80, F, 0, 116);
}

async function dessinerParcours() {
  await Promise.all([
    ...Object.entries(CASES).map(([nom, c]) => enregistrer(`case-${nom}`, 260, 220.6, 420, bouton(c))),
    enregistrer('ravito-allume', 520, 471.25, 900, ravito(true)), enregistrer('ravito-avenir', 520, 471.25, 900, ravito(true, false)), enregistrer('ravito-eteint', 520, 471.25, 900, ravito(false)),
    enregistrer('arche', 600, 505, 1000, arche()), enregistrer('panneau', 330, 300, 660, panneau()), enregistrer('cadeau', 200, 190, 400, cadeau()),
    enregistrer('nuage', 300, 170, 480, nuage()), enregistrer('nuages', 1040, 481, 1170, nuages()),
  ]);
}
module.exports = { dessinerParcours, nuage };
