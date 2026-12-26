// Ce qui est posé sur la route : le ravito, la ville-étape, les bornes, le fanion, le panneau, le cadeau et les nuages.
// Les cadres (largeur × hauteur, en centièmes d'unité) sont repris dans src/features/carte.
const O = require('./objets.cjs');
const { oeuf, rond, rect, forme, trait, groupe, en, ombre, texte, decoupe, enregistrer } = require('./crayon.cjs');
const { BLANC, NUIT, CORAIL, CORAIL2, JAUNE, JAUNE2, BLEU, BLEU2 } = O;

/** Le stand du ravito : 520 × 471, le sol à 397 du haut. `guirlande` : on y est passé, les lumières brillent. */
function ravito(guirlande) {
  const [toit, toit2, bois, bois2, nappe, poteau] = [CORAIL, BLANC, '#FFC98F', '#E5A061', BLEU, '#7A4630'];
  const store = Array.from({ length: 8 }, (_, i) => forme(`M${36 + i * 56} 96L${20 + i * 60} 176v18q30 26 60 0v-18L${92 + i * 56} 96Z`, i % 2 ? toit2 : toit)).join('');
  const boisson = (x, c) => rect(x, 262, 20, 28, 5, c) + rect(x, 262, 20, 8, 3, BLANC, { opacity: 0.6 });
  return ombre(260, 402, 236, 30, 0.2) + rect(48, 150, 16, 250, 5, poteau) + rect(456, 150, 16, 250, 5, poteau)
    + (guirlande ? oeuf(260, 230, 190, 90, '#FFE48A', { opacity: 0.45 }) : '')
    + rect(38, 286, 444, 26, 9, bois) + rect(38, 302, 444, 12, 6, bois2) + rect(52, 312, 416, 88, 6, nappe)
    + forme('M52 312h416v18q-26 22 -52 0t-52 0t-52 0t-52 0t-52 0t-52 0t-52 0t-52 0Z', '#7E90FF')
    + [80, 108, 136].map((x, i) => boisson(x, ['#7FF0D0', '#FF86B4', '#7FF0D0'][i])).join('')
    // Bananes, gourde, pastèque
    + forme('M196 282Q214 262 206 246Q240 262 222 288Q206 296 196 282Z', JAUNE) + forme('M214 286Q236 264 230 248Q262 268 240 290Q224 298 214 286Z', JAUNE2) + forme('M286 290Q290 250 326 250Q362 250 366 290Z', '#2BB790') + forme('M295 290Q298 260 326 260Q354 260 357 290Z', CORAIL) + [312, 326, 340].map((x) => oeuf(x, 278, 2.6, 4, NUIT)).join('')
    + rect(396, 246, 26, 44, 8, '#A88BFF') + rect(402, 236, 14, 12, 4, NUIT)
    + store + rect(30, 84, 460, 18, 8, CORAIL2)
    + rect(136, 18, 248, 74, 16, JAUNE2) + rect(136, 12, 248, 70, 16, JAUNE) + texte('RAVITO', 260, 68, 66, NUIT)
    + trait('M56 200Q160 246 260 206T464 200', '#7A4630', 4) + [[92, 214], [146, 224], [200, 220], [254, 209], [308, 200], [362, 200], [416, 205]].map(([x, y], i) => (guirlande ? rond(x, y + 8, 18, '#FFE48A', { opacity: 0.6 }) : '') + rond(x, y + 8, 9, guirlande ? [JAUNE, '#FF86B4', '#7FF0D0'][i % 3] : '#C6CADF')).join('');
}

/**
 * La ville-étape d'un objectif : 1080 × 760, le sol à 640 du haut. La route passe sous la porte.
 * Le nom de l'objectif est écrit par l'app sur la banderole blanche (500 × 104, à 262 du haut). `atteinte` : la ville est en fête.
 */
function ville(atteinte) {
  const maisons = [
    en(178, 520, 0.92, O.immeuble(170, 420, '#8FB8FF', '#6E9BF0', { toit: 'jardin' })), en(832, 516, 0.92, O.immeuble(180, 470, '#C7A6FF', '#A985EE')),
    en(72, 590, 0.95, O.immeuble(170, 290, '#FF9FC0', '#EC7DA3', { toit: 'pente' })), en(930, 590, 0.95, O.immeuble(170, 300, '#7FD9C4', '#58BFA8', { toit: 'pente' })),
    en(214, 618, 0.8, O.immeuble(150, 210, '#FFD56B', '#EDB73D', { store: CORAIL })), en(796, 618, 0.8, O.immeuble(150, 220, '#FF9C7D', '#EB7D5C', { store: BLEU })),
  ].join('');
  const tour = (x) => ombre(x, 646, 70, 16, 0.22) + rect(x - 48, 196, 96, 452, 14, JAUNE) + rect(x + 16, 196, 32, 452, 10, JAUNE2) + rect(x - 60, 176, 120, 34, 10, JAUNE2) + rect(x - 60, 168, 120, 32, 10, '#FFDE75')
    + forme(`M${x - 56} 170L${x} 92L${x + 56} 170Z`, BLEU) + forme(`M${x + 14} 111L${x + 56} 170H${x + 18}Z`, BLEU2) + trait(`M${x} 94V40`, NUIT, 7) + forme(`M${x + 3} 40L${x + 58} 56L${x + 3} 74Z`, atteinte ? CORAIL : '#C6CADF')
    + [410, 500].map((y) => rect(x - 24, y, 32, 46, 16, atteinte ? '#FFF3C4' : '#8A6A12')).join('') + rect(x - 58, 622, 116, 30, 10, NUIT);
  const guirlande = (y) => trait(`M284 ${y}Q500 ${y + 74} 716 ${y}`, NUIT, 4) + Array.from({ length: 9 }, (_, i) => { const t = (i + 0.5) / 9, x = 284 + 432 * t, yy = y + 148 * t * (1 - t); return forme(`M${x - 18} ${yy}H${x + 18}L${x} ${yy + 38}Z`, [CORAIL, BLEU, '#7FF0D0', '#FF86B4'][i % 4]); }).join('');
  return groupe(maisons + tour(262) + tour(738)
    + rect(232, 246, 536, 136, 24, JAUNE2) + rect(232, 238, 536, 134, 24, JAUNE) + rect(250, 254, 500, 104, 14, BLANC)
    + (atteinte ? guirlande(388) + [[330, 214], [500, 200], [670, 214]].map(([x, y], i) => rond(x, y, i === 1 ? 30 : 20, '#FFE48A', { opacity: 0.6 }) + rond(x, y, i === 1 ? 18 : 12, [CORAIL, BLANC, BLEU][i])).join('') : ''), 'translate(40 0)');
}

/** La borne au bord de la route : 120 × 150, le sol à 138. Son numéro est écrit par l'app sur la pierre (de 66 à 126). */
const borne = () => ombre(60, 138, 50, 10, 0.2) + forme('M14 138V62Q14 12 60 12Q106 12 106 62V138Z', '#D5DAF3') + forme('M14 138V62Q14 12 60 12Q96 12 96 62V138Z', BLANC) + decoupe(forme('M14 138V62Q14 12 60 12Q106 12 106 62V138Z', BLANC), rect(0, 0, 120, 58, 0, BLEU) + rect(96, 0, 24, 58, 0, BLEU2));

/** Le fanion planté là où mène la prochaine séance : 150 × 220, le pied en (30, 206). Les signes des efforts sont posés par l'app. */
const fanion = () => ombre(30, 206, 26, 8, 0.24) + rect(24, 12, 12, 196, 6, NUIT) + forme('M36 20H138Q146 20 142 28L126 58L142 88Q146 96 138 96H36Z', '#D5DAF3') + forme('M36 20H138Q146 20 142 28L126 58L132 70Q90 84 36 74Z', BLANC) + rond(30, 12, 10, JAUNE);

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
    enregistrer('ravito-allume', 520, 471.25, 900, ravito(true)), enregistrer('ravito-avenir', 520, 471.25, 900, ravito(false)),
    enregistrer('ville-avenir', 1080, 760, 1400, ville(false)), enregistrer('ville-atteinte', 1080, 760, 1400, ville(true)),
    enregistrer('borne', 120, 150, 240, borne()), enregistrer('fanion', 150, 220, 300, fanion()), enregistrer('panneau', 330, 300, 660, panneau()), enregistrer('cadeau', 200, 190, 400, cadeau()),
    enregistrer('nuage', 300, 170, 480, nuage()), enregistrer('nuages', 1040, 481, 1170, nuages()),
  ]);
}
module.exports = { dessinerParcours, nuage };
