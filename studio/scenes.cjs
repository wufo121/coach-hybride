// Les décors de la séance (salle, course, podium), la barre et ses disques, les médailles des rangs, l'icône de l'app.
// 100 = une unité. Les hauteurs du sol sont reprises dans src/features/seance/Decors.tsx.
const path = require('path');
const O = require('./objets.cjs');
const { nuage } = require('./parcours.cjs');
const { oeuf, rond, rect, forme, trait, groupe, en, ombre, texte, decoupe, hasard, enregistrer } = require('./crayon.cjs');
const { BLANC, NUIT, CORAIL, CORAIL2, JAUNE, JAUNE2, BLEU, BLEU2, LILAS, ROSE } = O;

/** La salle : 920 × 1099, les pieds à 118 du bas (y = 981). */
function salle() {
  const mur = rect(0, 0, 920, 880, 0, '#BBAAFF') + rect(0, 560, 920, 320, 0, '#A794F5') + rect(0, 552, 920, 14, 0, '#D9CFFF');
  const fenetre = (x) => rect(x, 90, 190, 330, 95, BLANC) + decoupe(rect(x + 14, 104, 162, 302, 81, BLANC), rect(x, 90, 190, 330, 0, '#BFE4FF') + groupe(nuage(), `translate(${x + 10} 190) scale(0.5)`) + rect(x, 330, 190, 100, 0, '#8FE0A8') + rond(x + 40, 340, 44, '#6FDC8C') + rond(x + 140, 350, 54, '#5FCB80')) + rect(x + 89, 104, 12, 302, 0, BLANC) + rect(x + 14, 250, 162, 12, 0, BLANC);
  const haltere = (x, y, c) => rect(x - 26, y - 5, 52, 10, 4, '#97A1C4') + [-1, 1].map((s) => rect(x + s * 25 - 11, y - 19, 22, 38, 7, c) + rect(x + s * 25 - 11 + 13, y - 19, 9, 38, 4, '#0B1240', { opacity: 0.16 })).join('');
  const etagere = groupe(rect(0, 0, 14, 260, 4, '#4A4C78') + rect(246, 0, 14, 260, 4, '#4A4C78') + [66, 146, 226].map((y, i) => rect(-6, y, 272, 16, 5, '#353761') + [44, 130, 216].map((x, j) => haltere(x, y - 20, [[CORAIL, CORAIL, CORAIL], [JAUNE, JAUNE, JAUNE], [BLEU, BLEU, BLEU]][i][j])).join('')).join(''), 'translate(26 620)');
  const boule = (x, y, r, c, c2) => ombre(x, y + r, r, 12) + rond(x, y, r, c) + decoupe(rond(x, y, r, c), oeuf(x + r * 0.2, y + r * 0.8, r * 1.1, r * 0.55, c2)) + trait(`M${x - r} ${y}Q${x} ${y + r * 0.35} ${x + r} ${y}M${x} ${y - r}Q${x - r * 0.35} ${y} ${x} ${y + r}`, c2, 5);
  const kettle = (x, y, c, c2) => ombre(x, y, 44, 9) + trait(`M${x - 22} ${y - 58}C${x - 34} ${y - 112} ${x + 34} ${y - 112} ${x + 22} ${y - 58}`, c2, 14) + rond(x, y - 36, 38, c) + decoupe(rond(x, y - 36, 38, c), oeuf(x + 6, y - 6, 44, 20, c2));
  const affiche = rect(668, 616, 190, 200, 12, BLANC) + rect(680, 628, 166, 176, 7, BLEU) + texte('ENCORE', 763, 704, 62, BLANC) + texte('UNE !', 763, 772, 72, JAUNE);
  const sol = rect(0, 876, 920, 240, 0, '#6E5AD0') + rect(0, 876, 920, 12, 0, '#8A78E4') + forme('M60 940H860L920 1099H0Z', '#E9B27C') + forme('M250 940H670L710 1099H210Z', '#F6CE9C') + forme('M60 940H860L864 950H56Z', '#FFE2BD') + trait('M250 940L210 1099M670 940L710 1099', '#C98B52', 5);
  return mur + fenetre(110) + fenetre(365) + fenetre(620) + etagere + affiche + sol + boule(384, 850, 44, ROSE, '#E4608F') + kettle(590, 906, '#4FDDB4', '#2BB790') + kettle(520, 890, '#FF9A3D', '#DE7A1E');
}

/** Le podium dans le stade : 920 × 1099, la première marche à 250 du bas (y = 849). */
function podium() {
  const a = hasard(21);
  const conf = Array.from({ length: 90 }, () => en(a(0, 920), a(0, 820), a(0.7, 1.4), rect(-9, -5, 18, 10, 3, [JAUNE, CORAIL, '#7FF0D0', BLANC, LILAS][Math.floor(a(0, 5))]), a(0, 180))).join('');
  const marche = (x, l, y, n, c, c2, dessus) => rect(x - l / 2, y, l, 1099 - y, 12, c) + rect(x + l / 2 - 26, y, 26, 1099 - y, 8, c2) + rect(x - l / 2 - 8, y - 8, l + 16, 26, 10, dessus) + texte(n, x - 8, y + 122, 128, dessus);
  return rect(0, 0, 920, 1099, 0, '#FF9FC0') + forme('M460 849L-100 -40H160ZM460 849L330 -40H590ZM460 849L760 -40H1020Z', '#FFB9D2') + groupe(O.tribune(960, 6, a, '#7A5BE0', '#6346C8'), 'translate(460 800)') + rect(0, 800, 920, 300, 0, '#F0553A') + trait('M0 840H920M0 902H920M0 990H920', BLANC, 6, { opacity: 0.7 }) + conf
    + marche(218, 230, 930, '2', '#D5DAF3', '#B5BDE0', BLANC) + marche(702, 230, 960, '3', '#FFB37A', '#E8935A', '#FFD9B8') + marche(460, 290, 857, '1', JAUNE, JAUNE2, '#FFF0B8');
}

/** La bande qui défile pendant la course : 2000 × 800, elle se répète. La piste est à 254,5 du bas (y = 545,5). Le ciel est vide. */
function bande() {
  const boucle = (dessin) => dessin + groupe(dessin, 'translate(-2000 0)') + groupe(dessin, 'translate(2000 0)');
  const collines = (y, amp, c, k, ph) => { let d = `M0 800V${y}`; for (let x = 0; x <= 2000; x += 20) d += `L${x} ${(y + amp * Math.sin((2 * Math.PI * k * x) / 2000 + ph)).toFixed(1)}`; return forme(`${d}V800Z`, c); };
  const loin = [[80, 150, 190, '#C9B8FF', '#B7A3FA'], [250, 120, 260, '#FFC4D8', '#F5AEC7'], [400, 170, 170, '#BFD0FF', '#A9BDF8'], [1160, 130, 230, '#FFD9A8', '#F2C48A'], [1310, 170, 300, '#C9B8FF', '#B7A3FA'], [1480, 130, 180, '#FFC4D8', '#F5AEC7']].map(([x, l, h, c, c2]) => groupe(O.immeuble(l, h, c, c2, { lum: '#FFF6D6' }), `translate(${x} 420)`)).join('');
  const objets = [[640, 440, 1, O.arbre()], [820, 452, 0.8, O.arbre()], [1010, 446, 1.05, O.arbre()], [1680, 444, 1, O.arbre()], [1860, 452, 0.85, O.arbre()], [30, 456, 0.9, O.arbre()], [730, 470, 1, O.banc()], [920, 472, 0.95, O.lampadaire()], [1230, 474, 0.9, O.buisson(undefined, '#FF86B4')], [1420, 470, 0.95, O.banc(BLEU, BLEU2)], [1580, 472, 0.95, O.lampadaire()], [1770, 474, 0.95, O.buisson(undefined, BLANC)], [210, 474, 1, O.buisson(undefined, '#A88BFF')], [400, 474, 0.95, O.lampadaire()], [520, 474, 0.85, O.buisson()]].map(([x, y, k, s]) => en(x, y, k, s)).join('');
  const piste = rect(0, 470, 2000, 334, 0, '#92DB7C') + rect(0, 484, 2000, 128, 0, '#D3B57E') + rect(0, 484, 2000, 116, 0, '#FFF3D2') + rect(0, 496, 2000, 92, 0, '#F7DDA6') + Array.from({ length: 25 }, (_, i) => rect(i * 80 + 12, 540, 34, 7, 3, '#E8C888')).join('');
  const devant = Array.from({ length: 22 }, (_, i) => en(i * 91 + 30, 660 + ((i * 53) % 110), 1.05, i % 3 ? O.herbe('#74C763') : O.fleur([ROSE, BLANC, LILAS][i % 9 / 3 | 0]))).join('');
  return boucle(loin) + collines(400, 26, '#BDF2A6', 2, 0.4) + collines(436, 16, '#A6E88F', 3, 2) + boucle(objets) + piste + boucle(devant);
}

const barre = () => rect(0, 19, 660, 11, 5, '#B9C1DC') + rect(0, 19, 660, 4, 2, '#EEF1FC') + [-1, 1].map((c) => rect(c > 0 ? 516 : 0, 15, 144, 19, 7, '#97A1C4') + rect(c > 0 ? 516 : 0, 15, 144, 7, 3, '#D3D9EF') + rect(330 + c * 184 - 6, 8, 12, 33, 5, '#7C87AF')).join('');
const DISQUES = { tartan: [CORAIL, CORAIL2], fluo: ['#D9F24B', '#B3CC22'], blanc: [BLANC, '#C9CEE6'], rose: [ROSE, '#E4608F'], cobalt: [BLEU, BLEU2] };
const disque = ([c, o]) => rect(3, 0, 34, 173, 13, o) + rect(3, 0, 24, 173, 11, c) + rect(8, 12, 7, 149, 3.5, BLANC, { opacity: 0.35 }) + rect(3, 78, 34, 17, 4, NUIT, { opacity: 0.25 });

// Les rangs : un disque de fonte vu de face, dont la matière change.
const MATIERES = [
  ['#4A4C78', '#353761', '#6A6C95', '#C9CEE6'], ['#7C87AF', '#5B668F', '#A3AED2', BLANC], ['#8FC3E8', '#5F99C6', '#CBE8FB', BLANC], ['#E0935A', '#B86C36', '#F7BE90', '#FFF1DE'],
  ['#D5DAF3', '#A3ABCF', BLANC, '#6A73A8'], [JAUNE, JAUNE2, '#FFE99A', '#8F5C00'], [BLEU, '#1F2BB4', '#FF86B4', JAUNE],
];
function rang(i) {
  const [c, o, clair, signe] = MATIERES[i];
  const branche = (n, r1, r2) => { let d = ''; for (let k = 0; k < 2 * n; k++) { const a = -Math.PI / 2 + (k * Math.PI) / n, r = k % 2 ? r2 : r1; d += `${k ? 'L' : 'M'}${260 + r * Math.cos(a)} ${252 + r * Math.sin(a)}`; } return `${d}Z`; };
  const rayons = i === 6 ? groupe(forme(branche(12, 246, 200), JAUNE), 'translate(0 6)') : '';
  return ombre(260, 484, 170, 22, 0.18) + rayons + rond(260, 278, 206, o) + rond(260, 252, 206, c) + decoupe(rond(260, 252, 206, c), forme('M-20 330L300 -20H430L90 520H-20Z', clair, { opacity: 0.35 })) + rond(260, 252, 160, 'none', { stroke: o, strokeWidth: 14 }) + rond(260, 258, 104, o) + rond(260, 252, 104, clair)
    + [0, 1, 2, 3, 4, 5].filter((k) => k < Math.max(3, i)).map((k, _, l) => { const a = -Math.PI / 2 + (k * 2 * Math.PI) / l.length; return rond(260 + 160 * Math.cos(a), 252 + 160 * Math.sin(a), 13, signe); }).join('')
    + forme(branche(5, 74, 34), o, { stroke: o, strokeWidth: 16, strokeLinejoin: 'round', transform: 'translate(0 7)' }) + forme(branche(5, 74, 34), signe === BLANC || i === 0 || i === 3 ? BLANC : signe, { stroke: signe === BLANC || i === 0 || i === 3 ? BLANC : signe, strokeWidth: 14, strokeLinejoin: 'round' });
}

/** L'icône : une basket qui fonce. Dessinée dans un carré de 1024. */
const basket = () => forme('M196 628C190 520 214 436 250 430C300 424 316 470 372 468C420 466 432 418 470 406C500 398 520 410 540 440C580 500 660 548 768 566C842 580 872 622 870 690H200Z', CORAIL)
  + forme('M196 628C360 700 640 700 870 662V700H200Z', CORAIL2) + forme('M236 434C300 424 316 470 372 468C410 466 428 432 452 414C470 460 440 540 350 540C280 540 236 500 236 434Z', '#FFB199')
  + trait('M524 470L586 432M570 516L632 478M622 552L684 514', BLANC, 30) + trait('M262 640C360 640 430 610 462 540', BLANC, 34)
  + rect(168, 672, 728, 92, 46, BLANC) + rect(168, 722, 728, 42, 21, '#D5DAF3') + rect(230, 716, 610, 18, 9, JAUNE);
const vitesse = trait('M84 470H176M40 566H150M96 850H420', BLANC, 34, { opacity: 0.85 });

async function dessinerScenes() {
  const images = path.join(__dirname, '../assets/images');
  await Promise.all([
    enregistrer('fond-force', 920, 1099, 1080, salle()), enregistrer('fond-podium', 920, 1099, 1080, podium()), enregistrer('bande-course', 2000, 800, 2400, bande()),
    enregistrer('barre', 660, 49.5, 800, barre()), ...Object.entries(DISQUES).map(([nom, c]) => enregistrer(`disque-${nom}`, 40, 173.3, 80, disque(c))),
    ...MATIERES.map((_, i) => enregistrer(`rang-${i}`, 520, 520, 520, rang(i))),
    enregistrer('icon', 1024, 1024, 1024, rect(0, 0, 1024, 1024, 0, BLEU) + rond(512, 560, 420, '#5B6CFF') + groupe(vitesse + basket(), 'translate(-10 -50) rotate(-9 512 512)'), { dossier: images, png: true }),
    enregistrer('favicon', 1024, 1024, 1024, rect(0, 0, 1024, 1024, 220, BLEU) + groupe(basket(), 'translate(-90 -190) scale(1.15)'), { dossier: images, png: true, taille: 48 }),
    enregistrer('android-icon-foreground', 1024, 1024, 1024, groupe(basket(), 'translate(195 145) scale(0.62)'), { dossier: images, png: true }),
    enregistrer('splash-icon', 1024, 1024, 600, groupe(vitesse + basket(), 'translate(-10 -50) rotate(-9 512 512)'), { dossier: images, png: true }),
  ]);
}
module.exports = { dessinerScenes };
