// La fresque du voyage : une seule grande peinture de 12 bandes, que l'app empile sans raccord. Une bande = 100 bornes = 10 × 11,6 unités.
// Un décor dure 2 bandes. Autour de chaque frontière, le sol, la route et les plantes passent peu à peu d'un décor à l'autre.
// La fresque se referme sur elle-même : après le stade, on retrouve le parc. `v` mesure le chemin depuis le départ, vers le haut.
const fs = require('fs');
const path = require('path');
const O = require('./objets.cjs');
const { oeuf, rond, rect, forme, trait, groupe, en, decoupe, hasard, enregistrer } = require('./crayon.cjs');

const L = 1000, BANDE = 1160, DECOR = 2 * BANDE, TOTAL = 12 * BANDE, PAS = 290;
const FONDU = 400; // la moitié de la longueur d'un passage entre deux décors

/** Même formule que src/features/carte/geometrie.ts. */
const pisteU = (t) => 1.5 * Math.cos((Math.PI * t) / 4) + (0.62 + 0.3 * Math.sin((6 * Math.PI * t) / 48)) * Math.sin((3 * Math.PI * t) / 4) + 0.55 * Math.sin((10 * Math.PI * t) / 48);
const px = (v) => 500 + 100 * pisteU(v / PAS);
/** Le côté où il y a le plus de place : les ravitos et les bornes s'y mettent (même règle dans l'app). */
const coteLibre = (v) => (px(v) > 500 ? -1 : 1);

// --- Ce qui fait un décor ---
const PETITS = ['#FFC928', '#FF6B4A', '#7FF0D0', '#FF86B4', '#FFFFFF'];
/** `sol` : la couleur du sol, puis celle du milieu du passage vers le décor suivant. `semis` : les petits détails au sol. `plantes` : [objet, part, taille]. */
const DECORS = [
  { nom: 'parc', sol: ['#A6E88F', '#C3DFC4'], semis: (a) => (a() < 0.3 ? O.fleur(['#FF86B4', '#FFFFFF', '#A88BFF'][Math.floor(a(0, 3))]) : O.herbe('#74C763')),
    plantes: [['arbre', 4, 1.05], ['cerisier', 1.4, 0.95], ['peuplier', 2, 0.95], ['buissonRose', 2, 0.8], ['buisson', 2, 0.8], ['rocher', 0.5, 0.6]],
    route: { bord: '#FFF3D2', tranche: '#D3B57E', sol: '#F7DDA6', clair: '#FFE9BD' } },
  { nom: 'ville', sol: ['#D9D6F4', '#F0DDD0'], semis: (a) => (a() < 0.6 ? rect(-22, -8, 44, 14, 4, '#C6C2EA') : rect(-14, -8, 28, 14, 4, '#EAE8FC')),
    plantes: [['arbre', 3, 0.72], ['peuplier', 2, 0.72], ['buissonBlanc', 2, 0.7], ['lampadaire', 1.6, 0.85], ['banc', 1, 0.8], ['velo', 0.4, 0.8], ['immeubleJaune', 1.6, 0.8], ['immeubleRose', 1.6, 0.8], ['immeubleBleu', 1.4, 0.8], ['immeubleMenthe', 1.4, 0.8], ['immeubleLilas', 1, 0.8]],
    route: { bord: '#FFFFFF', tranche: '#A6A1D2', sol: '#4C4F86', clair: '#575A95', detail: (p) => trait(p(), '#FFFFFF', 9, { strokeDasharray: '46 44', opacity: 0.9 }) } },
  { nom: 'plage', sol: ['#FFE3A6', '#C4D79C'], semis: (a) => { const k = a(); return k < 0.12 ? groupe(O.etoile(['#FF8A5C', '#FF86B4'][Math.floor(a(0, 2))]), 'scale(0.7)') : k < 0.24 ? O.caillou('#FFF6E2', '#E8CB96') : trait('M-20 0Q-10 -8 0 0T20 0', '#F0C77C', 6); },
    plantes: [['palmier', 4, 1.05], ['pin', 1.6, 0.95], ['parasol', 0.6, 0.85], ['parasolLilas', 0.5, 0.8], ['buisson', 1, 0.7], ['serviette', 0.5, 0.85], ['planche', 0.3, 0.8], ['rocherSable', 0.8, 0.6]],
    route: { bord: '#A8683C', tranche: '#8A5230', sol: '#DDA268', detail: (p, ys) => ys.map((y) => { const x = p.x(y); return trait(`M${x - 89} ${y}H${x + 89}`, '#C0824A', 6) + rond(x - 76, y + 22, 4, '#A8683C') + rond(x + 76, y + 22, 4, '#A8683C'); }).join('') } },
  { nom: 'foret', sol: ['#5FC79A', '#B4E2D8'], semis: (a) => { const k = a(); return k < 0.14 ? O.champignon(['#FF6B4A', '#FFB13D'][Math.floor(a(0, 2))]) : k < 0.28 ? O.caillou('#BCD9D3', '#8FB8B0') : O.herbe('#3A9E74'); },
    plantes: [['sapin', 5, 1.1], ['sapinBleu', 4, 1.2], ['souche', 0.8, 0.85], ['tronc', 0.6, 0.85], ['rocherVert', 0.8, 0.7], ['buisson', 0.8, 0.8]],
    route: { bord: '#C98F5E', tranche: '#7F5231', sol: '#B07647', clair: '#BD8354' } },
  { nom: 'neige', sol: ['#EFF5FF', '#9A96E2'], semis: (a) => (a() < 0.18 ? O.caillou('#C4D0EE', '#97A8D6') : trait('M-22 0Q0 -10 22 0', '#D0DEF8', 7)),
    plantes: [['sapinNeige', 5, 1.1], ['sapinNeigeBleu', 3, 1.2], ['rocherNeige', 1, 0.7], ['skis', 0.2, 0.85]],
    route: { bord: '#FFFFFF', tranche: '#A9BDEB', sol: '#C6D8FA', clair: '#D6E4FD', detail: (p) => [-48, -31, 31, 48].map((d) => trait(p(d), '#A9C1F0', 7, { opacity: 0.8 })).join('') } },
  { nom: 'stade', sol: ['#3A2F9C', '#74A3B5'], semis: (a) => groupe(a() < 0.5 ? rect(-9, -5, 18, 10, 3, PETITS[Math.floor(a(0, 5))]) : rond(0, 0, 6, PETITS[Math.floor(a(0, 5))]), `rotate(${a(0, 180).toFixed(0)})`),
    plantes: [['haie', 1, 0.85], ['cone', 1, 0.85], ['fanion', 1, 0.9], ['fanionBleu', 1, 0.9], ['buissonNuit', 3, 0.9], ['arbreNuit', 3, 0.95]],
    route: { bord: '#FFFFFF', tranche: '#1E1666', sol: '#F0553A', detail: (p) => [-60, -20, 20, 60].map((d) => trait(p(d), '#FFFFFF', 6, { opacity: 0.85 })).join('') } },
];

const BLEUS = ['#54BFA0', '#2B9E84', '#1B7A69'];
/** [dessin, demi-largeur, hauteur] : de quoi garder la route dégagée. */
const OBJETS = {
  arbreNuit: [() => O.arbre(['#7F8CF0', '#5A5FD6', '#443FB0'], '#2B2766'), 88, 252], buissonNuit: [() => O.buisson(['#7F8CF0', '#5A5FD6', '#443FB0'], '#FF86B4'), 78, 80],
  arbre: [O.arbre, 88, 252], cerisier: [O.cerisier, 88, 252], peuplier: [O.peuplier, 48, 306], buisson: [O.buisson, 78, 80], buissonRose: [() => O.buisson(undefined, '#FF86B4'), 78, 80], buissonBlanc: [() => O.buisson(undefined, '#FFFFFF'), 78, 80],
  rocher: [O.rocher, 74, 82], rocherSable: [() => O.rocher('#F3DDB8', '#D9B983'), 74, 82], rocherVert: [() => O.rocher('#BCD9D3', '#8FB8B0'), 74, 82], rocherNeige: [() => O.rocher('#FFFFFF', '#A9BDEB'), 74, 82],
  banc: [O.banc, 84, 80], lampadaire: [O.lampadaire, 30, 270], velo: [O.velo, 72, 94], kiosque: [O.kiosque, 164, 286], panier: [O.panier, 62, 296], nappe: [O.nappe, 96, 90], moulin: [O.moulin, 70, 296],
  immeubleCorail: [() => O.immeuble(200, 430, '#FF9C7D', '#EB7D5C', { store: '#3F55FF' }), 110, 470], immeubleJaune: [() => O.immeuble(170, 300, '#FFD56B', '#EDB73D', { toit: 'pente' }), 98, 392], immeubleBleu: [() => O.immeuble(190, 390, '#8FB8FF', '#6E9BF0', { toit: 'jardin', store: '#FF6B4A' }), 104, 446],
  immeubleLilas: [() => O.immeuble(180, 520, '#C7A6FF', '#A985EE'), 98, 560], immeubleRose: [() => O.immeuble(180, 340, '#FF9FC0', '#EC7DA3', { toit: 'pente', store: '#FFC928' }), 102, 432], immeubleMenthe: [() => O.immeuble(170, 470, '#7FD9C4', '#58BFA8', { toit: 'jardin' }), 94, 526],
  terrasse: [O.terrasse, 104, 232], feuTricolore: [O.feuTricolore, 26, 258], voiture: [O.voiture, 106, 100], bus: [O.bus, 170, 150], metro: [O.metro, 42, 240], fontaine: [O.fontaine, 116, 150], piedRoue: [O.piedRoue, 262, 580],
  palmier: [O.palmier, 122, 262], pin: [O.pin, 104, 250], parasol: [O.parasol, 116, 266], parasolLilas: [() => O.parasol('#A88BFF'), 116, 266], serviette: [O.serviette, 78, 56], planche: [O.planche, 36, 236], poste: [O.poste, 90, 312], chateau: [O.chateau, 74, 146], ballon: [O.ballon, 34, 64], phare: [O.phare, 104, 440], cabineBleue: [O.cabine, 56, 174], cabineRose: [() => O.cabine('#FF86B4'), 56, 174], cabineCorail: [() => O.cabine('#FF6B4A'), 56, 174],
  sapin: [O.sapin, 84, 256], sapinBleu: [() => O.sapin(BLEUS), 84, 256], souche: [O.souche, 52, 62], tronc: [O.tronc, 100, 70], tente: [O.tente, 134, 160], tenteLilas: [() => O.tente('#A88BFF', '#8766E6'), 134, 160], feuDeCamp: [O.feuDeCamp, 60, 100], flechage: [O.flechage, 66, 160], cabane: [O.cabane, 146, 470], cascade: [O.cascade, 176, 262],
  sapinNeige: [() => O.sapin(undefined, true), 84, 256], sapinNeigeBleu: [() => O.sapin(BLEUS, true), 84, 256], chalet: [O.chalet, 158, 376], bonhomme: [O.bonhomme, 74, 162], skis: [O.skis, 42, 194], igloo: [O.igloo, 106, 118], pylone: [O.pylone, 70, 300],
  haie: [O.haie, 56, 78], cone: [O.cone, 30, 70], fanion: [O.fanion, 34, 130], fanionBleu: [() => O.fanion('#7FF0D0'), 34, 130], projecteur: [O.projecteur, 64, 372], ecranGeant: [O.ecranGeant, 130, 262], podium: [O.podium, 128, 84],
  tribune: [() => O.tribune(400, 4, hasard(5)), 206, 240], tribuneMauve: [() => O.tribune(430, 5, hasard(9), '#6A3BB8', '#53299A'), 220, 290], tribunePetite: [() => O.tribune(320, 3, hasard(13), '#6A3BB8', '#53299A'), 166, 190],
};

/** Les grandes pièces de chaque décor : [objet, où (0 à 2320 depuis l'entrée), côté (-1 gauche, 1 droite), taille, distance à la route]. Elles se décalent seules si elles gênent la route. */
const PIECES = [
  [['kiosque', 660, -1, 1.05, 60], ['banc', 420, -1, 1, 20], ['moulin', 1010, 1, 1, 90], ['nappe', 1330, -1, 1, 40], ['panier', 1650, 1, 1, 60], ['lampadaire', 700, -1, 1, 10], ['lampadaire', 1480, 1, 1, 10], ['banc', 1800, -1, 1, 20]],
  [['immeubleCorail', 420, -1, 0.95, 60], ['immeubleJaune', 380, -1, 0.95, 270], ['immeubleBleu', 560, 1, 0.95, 40], ['immeubleLilas', 620, 1, 0.95, 230], ['voiture', 300, 1, 0.9, 60], ['fontaine', 850, 1, 1.05, 130], ['terrasse', 1010, -1, 0.9, 30], ['feuTricolore', 700, -1, 0.9, 10], ['piedRoue', 1330, 1, 0.66, 30], ['bus', 1290, -1, 0.85, 50], ['immeubleMenthe', 1510, -1, 0.95, 30], ['immeubleRose', 1470, -1, 0.95, 230], ['metro', 1680, 1, 0.95, 20], ['immeubleRose', 1830, 1, 0.9, 60], ['immeubleCorail', 1890, 1, 0.9, 250], ['terrasse', 1760, -1, 0.9, 20], ['velo', 900, -1, 0.9, 20]],
  [['cabineCorail', 430, -1, 1, 60], ['cabineBleue', 440, -1, 1, 180], ['cabineRose', 450, -1, 1, 300], ['chateau', 330, 1, 0.95, 40], ['parasol', 720, -1, 1, 50], ['serviette', 670, -1, 1, 140], ['planche', 900, -1, 1, 30], ['planche', 910, -1, 0.95, 100], ['poste', 1090, -1, 1.05, 60], ['palmier', 1390, -1, 1.15, 40], ['ballon', 1200, -1, 0.95, 40], ['phare', 1880, 1, 1.1, 60], ['parasolLilas', 1600, -1, 1, 60], ['serviette', 1560, -1, 1, 160]],
  [['cabane', 470, -1, 1.05, 60], ['tente', 640, 1, 1.1, 90], ['feuDeCamp', 560, 1, 0.9, 30], ['cascade', 1010, 1, 1.15, 100], ['souche', 860, -1, 1, 20], ['tenteLilas', 1530, -1, 1.05, 90], ['tronc', 1440, -1, 1, 40], ['flechage', 1690, 1, 1, 20]],
  [['chalet', 480, -1, 1.1, 70], ['bonhomme', 400, -1, 1, 20], ['pylone', 760, 1, 1.05, 60], ['skis', 640, -1, 1, 20], ['igloo', 1060, 1, 1.1, 60], ['chalet', 1520, 1, 0.95, 70], ['pylone', 1700, -1, 1.05, 60], ['bonhomme', 1400, -1, 1, 30]],
  [['tribune', 480, -1, 1, 40], ['tribunePetite', 420, 1, 1, 50], ['projecteur', 700, -1, 1, 60], ['ecranGeant', 860, 1, 1.05, 60], ['podium', 1020, -1, 1.05, 40], ['tribuneMauve', 1400, 1, 1, 40], ['tribunePetite', 1420, -1, 1.05, 40], ['projecteur', 1700, -1, 1, 40], ['cone', 1220, 1, 1, 20]],
];

const lisse = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const boucle = (v) => ((v % TOTAL) + TOTAL) % TOTAL;
/** La part de chaque décor à cet endroit. `depart` : tout au début du voyage, on est déjà en plein parc. */
function parts(v, depart) {
  const p = Array(6).fill(0);
  if (depart && v < FONDU) { p[0] = 1; return p; }
  const w = boucle(v), d = Math.floor(w / DECOR), dans = w - d * DECOR;
  const entree = lisse(0.5 + dans / (2 * FONDU)), sortie = lisse(0.5 - (DECOR - dans) / (2 * FONDU));
  p[(d + 5) % 6] += 1 - entree; p[(d + 1) % 6] += sortie; p[d] += entree - sortie;
  return p;
}
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const melange = (a, b, k) => `#${hex(a).map((x, i) => Math.round(x + (hex(b)[i] - x) * k).toString(16).padStart(2, '0')).join('')}`;
/** La couleur du sol : celle du décor, en passant par la teinte du milieu. */
function couleurSol(v, depart) {
  const p = parts(v, depart), d = p.indexOf(Math.max(...p)), autre = p.findIndex((x, i) => x > 0.001 && i !== d);
  if (autre < 0) return DECORS[d].sol[0];
  const milieu = DECORS[(d + 1) % 6 === autre ? d : autre].sol[1];
  return melange(milieu, DECORS[d].sol[0], Math.min(1, (p[d] - 0.5) * 2));
}

// --- La mise en place, une fois pour toute la fresque ---
const poses = []; // { nom, v, x, k, l, h }
const cables = []; // ceux du téléphérique, d'un bord à l'autre
const vie = []; // ce qui bouge : écrit dans src/constants/vie.json
const reserves = []; // rectangles à laisser libres { v0, v1, x0, x1 }
for (let v = 0; v <= TOTAL; v += PAS) {
  const c = coteLibre(v), x = px(v);
  if (v % BANDE === 0) { const [a, b] = [x + c * 100, x + c * 560].sort((m, n) => m - n); reserves.push({ v0: v - 50, v1: v + 330, x0: a, x1: b }); }
  else reserves.push({ v0: v - 20, v1: v + 130, x0: x + c * 195 - 60, x1: x + c * 195 + 60 });
}
/** L'objet cache-t-il la route ? On regarde sur toute sa hauteur. */
const surRoute = (v, x, l, h, marge = 128) => { for (let dy = -24; dy <= h * 0.92; dy += 24) if (Math.abs(x - px(v + dy)) < marge + l * (dy > h * 0.7 ? 0.7 : 0.92)) return true; return false; };
const dansReserve = (v, x, l, h) => reserves.some((r) => x + l > r.x0 && x - l < r.x1 && v + h > r.v0 && v < r.v1);
/** Ce qu'un objet cache derrière lui : tout, pour une tribune ou un immeuble ; une partie, pour un arbre. */
const profond = (l, h) => Math.max(56, h * (l > 92 ? 0.8 : 0.42));
const surAutre = (v, x, l, h) => poses.some((o) => Math.abs(o.x - x) < (o.l + l) * 0.82 && v < o.v + profond(o.l, o.h) && o.v < v + profond(l, h));

/** Les lacs et la baie : { v0, v1, bord(v) → x, sens }. On n'y plante rien. */
const eaux = [];
const dansEau = (v, x, l) => eaux.some((e) => e.dedans(v, x, l));

function lac(v, cote, rx, ry, teintes) {
  let x = px(v) + cote * (150 + rx);
  while (surRoute(v - ry, x, rx, ry * 2, 150)) x += cote * 10;
  eaux.push({ v, x, rx, ry, teintes, dedans: (w, y, l) => ((y - x) / (rx + l + 10)) ** 2 + ((w - v) / (ry + 40)) ** 2 < 1 });
  return x;
}
/** La baie : un côté entier de l'écran, dont le bord suit la route. */
const BAIE = { v0: 2 * DECOR + 380, v1: 2 * DECOR + 1800, cote: 1 };
BAIE.bord = (v) => {
  const k = lisse((v - BAIE.v0) / 330) * lisse((BAIE.v1 - v) / 330);
  let route = -Infinity; for (let d = -170; d <= 170; d += 20) route = Math.max(route, px(v + d));
  return 1060 - (1060 - (route + 210 + 26 * Math.sin(v / 90))) * k;
};
eaux.push({ dedans: (v, x, l) => v > BAIE.v0 - 40 && v < BAIE.v1 + 40 && x + l > BAIE.bord(v) - 40 });

/** Une traversée (rivière, canal) à l'endroit le plus droit de la route, près de v. */
const passage = (v) => { let m = v; for (let w = v - 260; w <= v + 260; w += 10) if (Math.abs(px(w + 60) - px(w - 60)) < Math.abs(px(m + 60) - px(m - 60))) m = w; return m; };
const RIVIERES = [
  { v: passage(DECOR + 1130), quai: true, teintes: ['#8FE0FF', '#57C8F5', '#B9B4E4'] },
  { v: passage(3 * DECOR + 1230), teintes: ['#8FE9F5', '#4FCBE6', '#2A9FC4'] },
];
const lit = (r, x) => r.v + 26 * Math.sin(x / 150 + r.v); // la rivière ondule
for (const r of RIVIERES) eaux.push({ dedans: (v) => v > r.v - 200 && v < r.v + 110 });

lac(700, 1, 210, 105, undefined); vie.push({ image: 'canard', v: 700, x: eaux.at(-1).x - 30, geste: 'glisse' }, { image: 'canard', v: 648, x: eaux.at(-1).x + 60, geste: 'glisse' });
lac(4 * DECOR + 1290, -1, 215, 110, ['#FFFFFF', '#BFE6FF', '#93C4F2']);
lac(3 * DECOR + 900, 1, 150, 60, ['#8FE9F5', '#4FCBE6', '#2A9FC4']);

PIECES.forEach((liste, d) => liste.forEach(([nom, ou, cote, k, ecart]) => {
  const [, l0, h0] = OBJETS[nom], l = l0 * k, h = h0 * k;
  let v = d * DECOR + ou, x = px(v) + cote * (128 + l + ecart), pose = false;
  for (let essai = 0; essai < 60 && !pose; essai++) {
    const w = v + (essai % 2 ? 1 : -1) * Math.floor(essai / 2) * 22;
    for (x = px(w) + cote * (128 + l + ecart * 0.4); x > l * 0.45 && x < L - l * 0.45; x += cote * 14) {
      if (!surRoute(w, x, l, h) && !dansReserve(w, x, l, h * 0.8) && !surAutre(w, x, l, h) && (nom === 'cascade' || !dansEau(w, x, l * 0.8))) { pose = true; v = w; break; }
    }
  }
  if (!pose) return console.log(`pas de place : ${nom} (${DECORS[d].nom}, ${ou})`);
  poses.push({ nom, v, x, k, l, h });
  if (nom === 'moulin') vie.push({ image: 'ailes', v: v + 236 * k, x, k, geste: 'tourne' });
  if (nom === 'pylone') { cables.push(v + 300 * k); vie.push({ image: 'nacelle', v: v + 296 * k, x: 500, geste: 'telepherique' }); }
  if (nom === 'piedRoue') vie.push({ image: 'roue', v: v + 330 * k, x, k, geste: 'tourneLent' });
  if (nom === 'phare') vie.push({ image: 'halo', v: v + 370 * k, x, k: 1.5, geste: 'brille' });
  if (nom === 'feuDeCamp') vie.push({ image: 'halo', v: v + 40, x, k: 1.1, geste: 'brille' });
  if (nom === 'projecteur') vie.push({ image: 'halo', v: v + 333 * k, x, k: 1.3, geste: 'brille' });
}));

// Les plantes : on tire des places au hasard, et on garde celles qui sont libres. Dans un passage, les deux décors se mélangent.
const alea = hasard(42);
for (let i = 0; i < 5200; i++) {
  const v = alea(0, TOTAL), x = alea(-20, L + 20), p = parts(v);
  let r = alea(), d = 0; while (d < 5 && r > p[d]) { r -= p[d]; d++; }
  const choix = DECORS[d].plantes, total = choix.reduce((a, c) => a + c[1], 0);
  let q = alea(0, total), j = 0; while (q > choix[j][1]) { q -= choix[j][1]; j++; }
  const [nom, , taille] = choix[j], k = taille * alea(0.8, 1.12), [, l0, h0] = OBJETS[nom], l = l0 * k, h = h0 * k;
  if (surRoute(v, x, l, h) || dansReserve(v, x, l * 0.9, h * 0.8) || dansEau(v, x, l * 0.7) || surAutre(v, x, l, h) || surAutre(v - TOTAL, x, l, h) || surAutre(v + TOTAL, x, l, h)) continue;
  // Les objets qu'on remarque ne se répètent pas à l'écran.
  if (choix[j][1] <= 1.6 && poses.some((o) => o.nom === nom && Math.abs(o.v - v) < 700)) continue;
  poses.push({ nom, v, x, k, l, h });
}

/** Un endroit libre au bord de la route, pour un animal. */
const libre = (v, cote, l) => { for (let w = v; w < v + 500; w += 20) for (let x = px(w) + cote * (150 + l); x > 40 && x < 960; x += cote * 15) if (!surRoute(w, x, l, 90) && !dansReserve(w, x, l, 90) && !surAutre(w, x, l, 60) && !dansEau(w, x, l)) return { v: w, x }; return null; };
const ajouter = (image, d, ou, cote, l, geste, plus = {}) => { const p = libre(d * DECOR + ou, cote, l); if (p) { vie.push({ image, ...p, geste, ...plus }); poses.push({ nom: null, ...p, k: 1, l, h: 60 }); } };
ajouter('renard', 3, 700, -1, 50, 'saute'); ajouter('renard', 3, 1750, -1, 50, 'saute');
ajouter('crabe', 2, 560, 1, 40, 'glisse'); ajouter('crabe', 2, 1450, -1, 40, 'glisse');
for (const [image, d, ou, x] of [['papillon', 0, 330, 300], ['papillonJaune', 0, 900, 640], ['papillon', 0, 1700, 380], ['papillonJaune', 3, 500, 640]]) vie.push({ image, v: d * DECOR + ou, x, geste: 'volette' });
for (const [ou, dx, image] of [[800, 190, 'voilier'], [1120, 230, 'voilierBleu'], [1420, 200, 'voilierLilas']]) { const v = 2 * DECOR + ou, x = BAIE.bord(v) + dx; if (x < 1030) vie.push({ image, v, x: Math.min(940, x), geste: 'flotte' }); }
vie.push({ image: 'montgolfiere', v: 1900, x: 150, geste: 'plane' }, { image: 'montgolfiere', v: 4 * DECOR + 560, x: 860, geste: 'plane' });
for (const ou of [700, 1250, 1640]) vie.push({ image: 'mouette', v: 2 * DECOR + ou, x: 500, geste: 'traverse' });

// --- Le dessin ---
/** Une bande : de v0 à v0 + 1160. En bas de l'image, v0. */
function bande(v0, depart) {
  const Y = (v) => v0 + BANDE - v, V = (y) => v0 + BANDE - y;
  const p = Object.assign((dx = 0, dy = 0) => { let d = ''; for (let y = -80; y <= BANDE + 80; y += 20) d += `${d ? 'L' : 'M'}${(px(V(y)) + dx).toFixed(1)} ${y + dy}`; return d; }, { x: (y) => px(V(y)) });
  const alea = hasard(Math.round(boucle(v0) / BANDE) * 10 + (depart ? 7 : 3));
  const id = `b${v0 + (depart ? 0.5 : 0)}`.replace(/[^a-z0-9]/g, '_');
  // Le sol : un dégradé continu, puis des vallons clairs et des creux, tous transparents pour suivre la couleur.
  const pas = Array.from({ length: 25 }, (_, i) => i / 24);
  let defs = `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1">${pas.map((k) => `<stop offset="${k}" stop-color="${couleurSol(V(k * BANDE), depart)}"/>`).join('')}</linearGradient>`
    + `<linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="${id}o" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0B1240" stop-opacity="0.1"/><stop offset="1" stop-color="#0B1240" stop-opacity="0"/></linearGradient>`;
  let sol = rect(-10, -10, L + 20, BANDE + 20, 0, `url(#${id}s)`);
  const vallon = (v, s) => { const y = Y(v), a = hasard(s), c = [0, 1, 2, 3].map(() => a(-46, 46)); const crete = `M-20 ${y + c[0]}C180 ${y + c[1] - 50} 330 ${y + c[1] + 40} 500 ${y + c[2]}S840 ${y + c[3] - 46} 1020 ${y + c[3]}`; return forme(`${crete}V${y - 130}H-20Z`, `url(#${id}o)`) + forme(`${crete}V${y + 230}H-20Z`, `url(#${id}h)`); };
  for (let n = Math.floor((v0 - 300) / 464); n * 464 < v0 + BANDE + 300; n++) sol += vallon(n * 464 + 180, (((n % 30) + 30) % 30) + 3);
  // Les petits détails, plus rares dans l'eau et jamais sur la route.
  let semis = '';
  for (let i = 0; i < 190; i++) {
    const x = alea(10, 990), y = alea(6, BANDE - 6), v = V(y), w = boucle(v), q = parts(v, depart);
    if (Math.abs(x - px(v)) < 140 || dansEau(w, x, 24)) { alea(); continue; }
    let r = alea(), d = 0; while (d < 5 && r > q[d]) { r -= q[d]; d++; }
    if ((d === 0 || d === 3) && alea() < 0.35) continue;
    semis += en(x, y, alea(0.7, 1.05), DECORS[d].semis(alea));
  }
  // L'eau
  let eau = '';
  for (const e of eaux) for (const tour of [-TOTAL, 0, TOTAL]) {
    if (!e.rx || Math.abs(Y(e.v + tour) - BANDE / 2) > BANDE / 2 + e.ry + 40) continue;
    const y = Y(e.v + tour), { x, rx, ry } = e;
    eau += O.eau(`M${x - rx} ${y}C${x - rx} ${y - ry * 0.9} ${x - rx * 0.3} ${y - ry * 1.15} ${x + rx * 0.2} ${y - ry * 0.95}C${x + rx * 0.8} ${y - ry * 0.8} ${x + rx * 1.1} ${y - ry * 0.2} ${x + rx * 0.95} ${y + ry * 0.3}C${x + rx * 0.7} ${y + ry * 1.1} ${x} ${y + ry * 1.05} ${x - rx * 0.5} ${y + ry * 0.85}C${x - rx * 0.85} ${y + ry * 0.7} ${x - rx} ${y + ry * 0.4} ${x - rx} ${y}Z`, e.teintes);
  }
  if (v0 + BANDE > BAIE.v0 - 60 && v0 < BAIE.v1 + 60) {
    const cote = (dx) => { let d = `M1100 ${BANDE + 90}`; for (let v = v0 - 80; v <= v0 + BANDE + 80; v += 20) d += `L${(BAIE.bord(v) + dx).toFixed(1)} ${Y(v)}`; return `${d}L1100 -90Z`; };
    eau += forme(cote(-44), '#EFC67F') + forme(cote(-20), O.BLANC) + forme(cote(0), '#8BE8F4') + forme(cote(26), '#62D3EE') + forme(cote(84), '#3FBDE8') + forme(cote(170), '#2FA6DC');
    for (let v = v0 + 40; v < v0 + BANDE; v += 88) { const x = BAIE.bord(v) + 110 + alea(0, 90); eau += trait(`M${x} ${Y(v)}q18 -14 36 0t36 0`, O.BLANC, 6, { opacity: 0.6 }); }
  }
  const ponts = [];
  for (const r of RIVIERES) {
    if (Math.abs(Y(r.v) - BANDE / 2) > BANDE / 2 + 160) continue;
    const y = Y(r.v), x = px(r.v), [clair, moyen, rive] = r.teintes;
    let d = ''; for (let X = -40; X <= 1040; X += 20) d += `${d ? 'L' : 'M'}${X} ${(y - lit(r, X) + r.v).toFixed(1)}`;
    eau += trait(d, '#0B1240', 164, { opacity: 0.07 }) + trait(d, rive, 144) + trait(d, moyen, 112) + groupe(trait(d, clair, 20, { opacity: 0.85, strokeDasharray: '110 90' }), 'translate(0 -22)') + groupe(trait(d, clair, 12, { opacity: 0.7, strokeDasharray: '60 130' }), 'translate(40 20)');
    // Le pont suit la route : en ville, seulement les barrières ; ailleurs, des planches en travers.
    const surLePont = (k, cote) => { const pente = (px(r.v - k - 6) - px(r.v - k + 6)) / 12, n = Math.hypot(1, pente); return { x: px(r.v - k) + cote / n, y: y + k - (cote * pente) / n, angle: (-Math.atan(pente) * 180) / Math.PI }; };
    const planches = r.quai ? '' : Array.from({ length: 8 }, (_, i) => { const q = surLePont(-92 + i * 27, 0); return groupe(rect(-128, -13, 256, 24, 6, i % 2 ? '#D09A62' : '#E2B07E') + rect(-128, 6, 256, 6, 3, '#A8683C'), `translate(${q.x} ${q.y}) rotate(${q.angle})`); }).join('');
    const [barre, poteau] = r.quai ? ['#C7A6FF', '#8766E6'] : ['#7A4630', '#95583C'];
    ponts.push(planches + [-1, 1].map((c) => trait(Array.from({ length: 22 }, (_, i) => { const q = surLePont(-108 + i * 10, c * 124); return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(''), barre, 14) + [-104, -2, 100].map((k) => { const q = surLePont(k, c * 124); return groupe(rect(-10, -30, 20, 44, 7, poteau), `translate(${q.x} ${q.y}) rotate(${q.angle})`); }).join('')).join(''));
  }
  // La route : celle du décor, et par-dessus celle du suivant qui apparaît peu à peu.
  const ys = Array.from({ length: Math.ceil(BANDE / 44.6) + 4 }, (_, i) => v0 + BANDE - (Math.floor(v0 / 44.6 - 1) + i) * 44.6);
  const dessinRoute = ({ bord, tranche, sol: c, clair, detail }) => trait(p(0, 18), tranche, 206) + trait(p(), bord, 206) + trait(p(), c, 182) + (clair ? trait(p(-14, -4), clair, 120, { opacity: 0.6 }) : '') + (detail ? detail(p, ys) : '');
  let route = '';
  const presents = DECORS.map((_, d) => pas.map((k) => parts(V(k * BANDE), depart)[d])).map((q, d) => ({ d, q })).filter(({ q }) => Math.max(...q) > 0.001)
    .sort((a, b) => b.q.reduce((x, y) => x + y) - a.q.reduce((x, y) => x + y)); // le plus présent dessous
  presents.forEach(({ d, q }, i) => {
    if (!i) { route += dessinRoute(DECORS[d].route); return; }
    defs += `<linearGradient id="${id}g${d}" x1="0" y1="0" x2="0" y2="1">${pas.map((k, j) => `<stop offset="${k}" stop-color="#fff" stop-opacity="${q[j].toFixed(3)}"/>`).join('')}</linearGradient><mask id="${id}m${d}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${L + 20}" height="${BANDE + 20}">${rect(-10, 0, L + 20, BANDE, 0, `url(#${id}g${d})`)}</mask>`;
    route += groupe(dessinRoute(DECORS[d].route), undefined, { mask: `url(#${id}m${d})` });
  });
  // Les objets, du plus loin au plus proche. Ceux de la bande d'à côté dépassent sur celle-ci : on les dessine aussi.
  const debout = poses.filter((o) => o.nom).flatMap((o) => [-TOTAL, 0, TOTAL].map((tour) => ({ ...o, v: o.v + tour })))
    .filter((o) => o.v > v0 - o.h - 60 && o.v < v0 + BANDE + 60 && !(depart && o.v < 380 && ['tribune', 'haie', 'cone', 'fanion', 'projecteur', 'ecran', 'podium'].some((n) => o.nom.startsWith(n))))
    .sort((a, b) => b.v - a.v);
  const fils = cables.filter((v) => Math.abs(Y(v) - BANDE / 2) < BANDE / 2 + 60).map((v) => trait(`M-20 ${Y(v) - 6}Q500 ${Y(v) + 10} 1020 ${Y(v) - 6}`, '#4A4C78', 5)).join('');
  return `<defs>${defs}</defs>${sol}${semis}${eau}${route}${ponts.join('')}${debout.map((o) => en(o.x, Y(o.v), o.k, OBJETS[o.nom][0]())).join('')}${fils}`;
}

/** Les images posées par l'app : [dessin, x0, y0, largeur, hauteur] autour de leur pied, ou de leur axe. */
const VIVANTS = {
  canard: [O.canard, -46, -58, 104, 70], voilier: [O.voilier, -78, -164, 156, 180], voilierBleu: [() => O.voilier('#3F55FF'), -78, -164, 156, 180], voilierLilas: [() => O.voilier('#A88BFF'), -78, -164, 156, 180],
  renard: [O.renard, -50, -116, 132, 128], crabe: [O.crabe, -62, -58, 124, 70], papillon: [O.papillon, -46, -36, 92, 76], papillonJaune: [() => O.papillon('#FFC928'), -46, -36, 92, 76], mouette: [O.mouette, -62, -40, 124, 52],
  nacelle: [O.nacelle, -40, -4, 80, 114], montgolfiere: [O.montgolfiere, -124, -334, 248, 340], ailes: [O.ailes, -154, -154, 308, 308], roue: [O.roue, -270, -270, 540, 540], halo: [O.halo, -100, -100, 200, 200],
};

async function dessinerMondes() {
  const n = (x) => Math.round(x * 100) / 100;
  await Promise.all([
    ...Array.from({ length: 12 }, (_, i) => enregistrer(`bande-${i}`, L, BANDE, 1200, bande(i * BANDE))),
    enregistrer('bande-depart', L, BANDE, 1200, bande(0, true)), enregistrer('bande-avant', L, BANDE, 1200, bande(-BANDE, true)),
    ...Object.entries(VIVANTS).map(([nom, [f, x, y, l, h]]) => enregistrer(`vie-${nom}`, l, h, Math.round(l * 1.5), groupe(f(), `translate(${-x} ${-y})`))),
  ]);
  // Où l'app pose ce qui bouge, et la couleur du sol pour les côtés d'un grand écran. En bornes et en unités.
  const donnees = {
    vivants: vie.map(({ image, v, x, k = 1, geste }) => { const [, x0, y0, l, h] = VIVANTS[image]; return { image, borne: n(boucle(v) / 11.6), x: n((x - 500) / 100), cadre: [x0, y0, l, h].map((a) => n((a * k) / 100)), geste }; }).sort((a, b) => a.borne - b.borne),
    sols: Array.from({ length: 48 }, (_, i) => couleurSol(i * PAS)),
  };
  fs.writeFileSync(path.join(__dirname, '../src/constants/fresque.json'), `${JSON.stringify(donnees, null, 1)}\n`);
}

module.exports = { dessinerMondes };
