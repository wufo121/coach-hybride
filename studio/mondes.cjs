// Les six décors du voyage, en deux versions chacun pour ne pas se répéter. Une image = 100 bornes de route = 10 × 11,6 unités.
// Le sol monte jusqu'à un bord en vague qui recouvre le décor suivant : c'est ce qui donne le relief.
const O = require('./objets.cjs');
const { oeuf, rond, rect, forme, trait, groupe, en, decoupe, hasard, enregistrer } = require('./crayon.cjs');

// Mêmes nombres que src/features/carte/geometrie.ts.
const L = 1000, H = 1700, HAUT = 400, BAS = 1560, PAS = 290;
const pisteX = (y) => 500 + 230 * Math.sin(((BAS - y) / PAS) * (Math.PI / 2) + 0.35);
const piste = (dx = 0, dy = 0) => { let d = ''; for (let y = 340; y <= H + 60; y += 20) d += `${d ? 'L' : 'M'}${(pisteX(y) + dx).toFixed(1)} ${y + dy}`; return d; };
/** Un point est libre s'il est loin de la piste. */
const libre = (x, y, marge) => Math.abs(x - pisteX(y)) > 118 + marge;

const bord = (dy = 0) => `M-20 ${HAUT + 14 + dy}C110 ${HAUT - 34 + dy} 220 ${HAUT - 30 + dy} 340 ${HAUT + 4 + dy}S560 ${HAUT + 34 + dy} 680 ${HAUT + dy}S900 ${HAUT - 36 + dy} 1020 ${HAUT + 12 + dy}`;
const SOL = `${bord()}V${H + 10}H-20Z`;

const vagues = (ys, c, o = 1) => ys.map(([y, a, h]) => forme(`M-20 ${y}Q250 ${y - a} 500 ${y}T1020 ${y}V${y + h}Q750 ${y + h + a} 500 ${y + h}T-20 ${y + h}Z`, c, { opacity: o })).join('');

/** Sème de petites choses hors de la piste. */
function semer(alea, combien, marge, fait) {
  let f = '';
  for (let i = 0; i < combien; i++) { const x = alea(20, 980), y = alea(HAUT + 60, BAS + 90); if (libre(x, y, marge)) f += en(x, y, alea(0.75, 1.1), fait(alea, i)); }
  return f;
}

const chemin = ({ large = 224, bord: b, tranche, sol, clair, detail = '' }) =>
  trait(piste(0, 20), tranche, large) + trait(piste(), b, large) + trait(piste(), sol, large - 26) + (clair ? trait(piste(-14, -4), clair, large - 90, { opacity: 0.6 }) : '') + detail;

const MONDES = [
  // 0. Le parc
  {
    sol: '#A6E88F', relief: ['#92DB7C', '#BDF2A6'], semis: (a, i) => (i % 4 === 0 ? O.fleur(['#FF86B4', '#FFFFFF', '#A88BFF'][Math.floor(a(0, 3))]) : O.herbe('#74C763')), combien: 70,
    chemin: chemin({ bord: '#FFF3D2', tranche: '#D3B57E', sol: '#F7DDA6', clair: '#FFE9BD' }),
    versions: [
      { dessous: O.eau('M560 760C560 690 690 664 800 676C930 690 990 740 976 800C960 870 860 886 760 876C640 866 560 830 560 760Z'),
        objets: [[720, 760, 1, O.canard()], [842, 812, 0.8, groupe(O.canard(), 'scale(-1 1)')], [620, 620, 1.05, O.arbre()], [900, 640, 1.25, O.arbre()], [775, 1010, 1.1, O.banc()], [936, 1030, 1, O.lampadaire()], [170, 1180, 1.5, O.arbre()], [60, 1310, 1, O.buisson(undefined, '#FF86B4')], [318, 1320, 0.85, O.buisson()], [70, 860, 1, O.arbre()], [40, 560, 0.9, O.buisson(undefined, '#FFFFFF')], [945, 1360, 0.95, O.arbre()], [900, 1500, 0.8, O.buisson(undefined, '#A88BFF')], [200, 520, 0.8, O.buisson()]] },
      { dessous: oeuf(180, 1200, 200, 90, '#92DB7C') + oeuf(740, 800, 250, 100, '#92DB7C'),
        objets: [[180, 1230, 1.05, O.kiosque()], [40, 1370, 0.9, O.buisson(undefined, '#A88BFF')], [345, 1300, 0.9, O.buisson(undefined, '#FFFFFF')], [660, 850, 1.1, O.nappe()], [860, 760, 1.4, O.arbre()], [560, 640, 0.9, O.arbre()], [930, 1000, 1.05, O.panier()], [790, 1060, 0.9, O.ballon()], [60, 800, 0.95, O.arbre()], [96, 560, 0.8, O.lampadaire()], [950, 1330, 0.85, O.buisson(undefined, '#FF86B4')], [905, 1470, 1, O.arbre()]] },
    ],
  },
  // 1. La ville
  {
    sol: '#D9D6F4', relief: ['#CBC7EC', '#E6E4FB'], semis: (a, i) => (i % 3 ? rect(-22, -8, 44, 14, 4, '#CBC7EC') : rect(-14, -8, 28, 14, 4, '#E9E7FC')), combien: 80,
    chemin: chemin({ bord: '#FFFFFF', tranche: '#A6A1D2', sol: '#4C4F86', clair: '#575A95', detail: trait(piste(), '#FFFFFF', 9, { strokeDasharray: '46 44', opacity: 0.9 }) }),
    versions: [
      { dessous: '', objets: [[130, 1180, 1, O.immeuble(220, 430, '#FF9C7D', '#EB7D5C', { store: '#3F55FF' })], [315, 1150, 0.92, O.immeuble(150, 300, '#FFD56B', '#EDB73D', { toit: 'pente' })], [600, 700, 0.95, O.immeuble(190, 390, '#8FB8FF', '#6E9BF0', { toit: 'jardin', store: '#FF6B4A' })], [800, 690, 1, O.immeuble(180, 520, '#C7A6FF', '#A985EE', {})], [950, 720, 0.95, O.immeuble(170, 340, '#FF9FC0', '#EC7DA3', { toit: 'pente' })], [800, 900, 0.95, O.terrasse()], [640, 830, 0.8, O.arbre()], [940, 1040, 0.95, O.feuTricolore()], [760, 1050, 0.95, O.velo()], [90, 1330, 0.95, O.voiture()], [290, 1300, 0.75, O.arbre()], [66, 830, 1, O.metro()], [110, 600, 0.9, O.arbre()], [930, 1340, 0.9, O.arbre()], [880, 1490, 0.9, O.borne()]] },
      { dessous: O.eau('M600 860C640 800 760 790 850 806C960 824 1010 870 1000 930C980 1000 860 1010 770 996C660 980 580 930 600 860Z'),
        objets: [[90, 1200, 1, O.immeuble(170, 520, '#7FD9C4', '#58BFA8', { toit: 'jardin' })], [270, 1190, 0.95, O.immeuble(190, 330, '#FFB3C9', '#F08FAE', { store: '#FFC928' })], [640, 680, 0.95, O.immeuble(200, 330, '#FFD56B', '#EDB73D', { toit: 'pente', store: '#A88BFF' })], [850, 700, 1.05, O.immeuble(220, 450, '#FF9C7D', '#EB7D5C', {})], [890, 890, 0.9, O.canard()], [720, 930, 0.8, O.canard()], [560, 800, 0.8, O.buisson(undefined, '#FF86B4')], [900, 1080, 0.95, O.banc('#3F55FF', '#2A38D8')], [200, 1340, 0.85, O.bus()], [60, 860, 0.85, O.arbre()], [90, 590, 1, O.feuTricolore()], [940, 1370, 1, O.metro()], [880, 1500, 0.8, O.buisson()]] },
    ],
  },
  // 2. La plage
  {
    sol: '#FFE3A6', relief: ['#FBD48A', '#FFEDC4'], semis: (a, i) => (i % 5 === 0 ? groupe(O.etoile(['#FF8A5C', '#FF86B4'][Math.floor(a(0, 2))]), `rotate(${a(0, 60).toFixed(0)}) scale(0.7)`) : i % 5 === 1 ? O.caillou('#FFF6E2', '#E8CB96') : trait('M-20 0Q-10 -8 0 0T20 0', '#F0C77C', 6)), combien: 56,
    chemin: chemin({ bord: '#A8683C', tranche: '#8A5230', sol: '#DDA268', detail: (() => { let f = ''; for (let y = 330; y < H + 60; y += 44) { const x = pisteX(y); f += trait(`M${x - 97} ${y}H${x + 97}`, '#C0824A', 6) + rond(x - 84, y + 22, 4, '#A8683C') + rond(x + 84, y + 22, 4, '#A8683C'); } return f; })() }),
    versions: [
      { mer: 'droite', objets: [[930, 820, 1.05, O.voilier()], [880, 600, 0.75, O.voilier('#3F55FF')], [610, 690, 1.25, O.palmier()], [560, 860, 0.9, O.ballon()], [120, 1160, 1.15, O.palmier()], [250, 1230, 1, O.parasol()], [180, 1320, 1.05, O.serviette()], [330, 1330, 0.85, O.chateau()], [60, 820, 1, O.planche()], [130, 830, 0.95, O.planche('#7FF0D0', '#FF6B4A')], [90, 560, 0.9, O.parasol('#A88BFF')], [905, 1400, 0.95, O.crabe()], [930, 1530, 0.9, O.palmier()]] },
      { mer: 'gauche', objets: [[110, 1150, 1.1, O.voilier('#A88BFF')], [190, 1290, 0.8, O.voilier()], [740, 860, 1.05, O.poste()], [930, 720, 1.2, O.palmier()], [560, 660, 0.95, O.parasol('#3F55FF')], [610, 740, 0.95, O.serviette('#FF86B4')], [920, 1000, 1, O.planche('#FFC928', '#FF6B4A')], [850, 1010, 0.9, O.planche()], [760, 1060, 0.9, O.chateau()], [940, 1330, 1.05, O.parasol('#FF6B4A')], [890, 1480, 0.9, O.ballon()], [560, 890, 0.85, O.crabe()]] },
    ],
  },
  // 3. La forêt
  {
    sol: '#5FC79A', relief: ['#4DB687', '#74D6AB'], semis: (a, i) => (i % 6 === 0 ? O.champignon(['#FF6B4A', '#FFB13D'][Math.floor(a(0, 2))]) : i % 6 === 1 ? O.caillou('#BCD9D3', '#8FB8B0') : O.herbe('#3A9E74')), combien: 74,
    chemin: chemin({ bord: '#C98F5E', tranche: '#7F5231', sol: '#B07647', clair: '#BD8354' }),
    riviere: ['#8FE9F5', '#4FCBE6', '#2A9FC4'],
    versions: [
      { riviere: 1070, objets: [[90, 960, 1.2, O.sapin()], [190, 1300, 1.05, O.tente()], [350, 1290, 0.75, O.feuDeCamp()], [60, 1390, 0.9, O.sapin()], [560, 640, 1.1, O.sapin()], [700, 600, 1.45, O.sapin(['#54BFA0', '#2B9E84', '#1B7A69'])], [830, 690, 1.2, O.sapin()], [950, 640, 1.35, O.sapin(['#54BFA0', '#2B9E84', '#1B7A69'])], [660, 860, 1.05, O.tronc()], [880, 900, 1.1, O.renard()], [940, 1290, 1.15, O.sapin()], [890, 1500, 0.95, O.souche()], [40, 700, 1.15, O.sapin(['#54BFA0', '#2B9E84', '#1B7A69'])], [170, 510, 0.9, O.sapin()]] },
      { riviere: 610, objets: [[110, 1150, 1.45, O.sapin(['#54BFA0', '#2B9E84', '#1B7A69'])], [260, 1190, 1.15, O.sapin()], [50, 1310, 1.2, O.sapin()], [330, 1330, 0.95, O.souche()], [190, 1360, 0.95, O.renard()], [700, 840, 1.2, O.tente('#A88BFF', '#8766E6')], [880, 870, 0.95, O.feuDeCamp()], [950, 780, 1.3, O.sapin()], [560, 780, 0.9, O.sapin(['#54BFA0', '#2B9E84', '#1B7A69'])], [820, 1050, 1, O.flechage()], [950, 1120, 1.1, O.sapin(['#54BFA0', '#2B9E84', '#1B7A69'])], [940, 1420, 1.25, O.sapin()], [60, 860, 1, O.sapin()], [90, 480, 0.9, O.sapin(['#54BFA0', '#2B9E84', '#1B7A69'])], [880, 480, 1.1, O.sapin()]] },
    ],
  },
  // 4. La neige
  {
    sol: '#EFF5FF', relief: ['#DCE8FD', '#FFFFFF'], semis: (a, i) => (i % 5 === 0 ? O.caillou('#C4D0EE', '#97A8D6') : trait('M-22 0Q0 -10 22 0', '#D0DEF8', 7)), combien: 56,
    chemin: chemin({ bord: '#FFFFFF', tranche: '#A9BDEB', sol: '#C6D8FA', clair: '#D6E4FD', detail: trait(piste(-52), '#A9C1F0', 7, { opacity: 0.8 }) + trait(piste(-34), '#A9C1F0', 7, { opacity: 0.8 }) + trait(piste(34), '#A9C1F0', 7, { opacity: 0.8 }) + trait(piste(52), '#A9C1F0', 7, { opacity: 0.8 }) }),
    versions: [
      { fond: groupe(O.montagne(560, 330), 'translate(760 480)') + groupe(O.montagne(420, 230), 'translate(180 470)'), objets: [[180, 1230, 1.1, O.chalet()], [55, 1360, 1, O.sapin(undefined, true)], [345, 1300, 0.95, O.bonhomme()], [720, 860, 1.05, O.pylone()], [560, 660, 1, O.sapin(undefined, true)], [900, 720, 1.35, O.sapin(['#54BFA0', '#2B9E84', '#1B7A69'], true)], [960, 860, 1, O.sapin(undefined, true)], [870, 1040, 0.95, O.skis()], [945, 1330, 1.05, O.sapin(undefined, true)], [880, 1190, 0.9, O.fanion()], [60, 760, 1.15, O.sapin(['#54BFA0', '#2B9E84', '#1B7A69'], true)], [120, 940, 0.9, O.fanion('#3F55FF')], [520, 960, 0.9, O.fanion()]] },
      { fond: groupe(O.montagne(600, 300), 'translate(230 480)') + groupe(O.montagne(380, 210), 'translate(860 470)'), dessous: O.eau('M560 780C580 710 700 690 810 700C940 712 1000 760 984 826C960 890 850 900 750 892C630 884 548 840 560 780Z', ['#FFFFFF', '#BFE6FF', '#93C4F2']) + trait('M640 800Q700 770 760 800T880 780M700 850Q760 830 820 850', '#FFFFFF', 6),
        objets: [[110, 1180, 1.4, O.sapin(undefined, true)], [250, 1230, 1.1, O.sapin(['#54BFA0', '#2B9E84', '#1B7A69'], true)], [60, 1340, 0.95, O.bonhomme()], [310, 1340, 0.85, O.skis()], [600, 650, 1, O.sapin(['#54BFA0', '#2B9E84', '#1B7A69'], true)], [900, 650, 1.2, O.sapin(undefined, true)], [820, 1070, 0.9, O.chalet()], [940, 1370, 1.2, O.sapin(undefined, true)], [870, 1490, 0.8, O.fanion()], [70, 860, 1, O.sapin(undefined, true)], [110, 600, 0.95, O.fanion('#3F55FF')], [560, 980, 0.85, O.fanion()]] },
    ],
  },
  // 5. Le stade, de nuit
  {
    sol: '#3A2F9C', relief: ['#30268A', '#463AB0'], semis: (a, i) => groupe(i % 2 ? rect(-9, -5, 18, 10, 3, [O.JAUNE, O.CORAIL, '#7FF0D0', O.ROSE, '#FFFFFF'][Math.floor(a(0, 5))]) : rond(0, 0, 6, [O.JAUNE, O.CORAIL, '#7FF0D0', O.ROSE, '#FFFFFF'][Math.floor(a(0, 5))]), `rotate(${a(0, 180).toFixed(0)})`), combien: 120,
    chemin: chemin({ large: 236, bord: '#FFFFFF', tranche: '#1E1666', sol: '#F0553A', detail: [-66, -22, 22, 66].map((d) => trait(piste(d), '#FFFFFF', 6, { opacity: 0.85 })).join('') }),
    versions: [
      { objets: (a) => [[150, 1200, 1, O.tribune(350, 4, a)], [60, 1340, 0.95, O.haie()], [310, 1330, 0.95, O.haie()], [770, 720, 1, O.tribune(430, 4, a)], [790, 1010, 1, O.ecranGeant()], [955, 1080, 1.05, O.projecteur(1)], [60, 850, 1, O.projecteur(-1)], [940, 1400, 0.9, O.haie()], [905, 1510, 0.9, O.cone()], [120, 560, 0.85, O.cone()], [740, 800, 0.9, O.fanions(420)]] },
      { objets: (a) => [[130, 1290, 1, O.tribune(330, 3, a, '#6A3BB8', '#53299A')], [330, 1130, 1, O.projecteur(-1)], [790, 900, 1, O.tribune(430, 5, a, '#6A3BB8', '#53299A')], [700, 1050, 0.9, O.haie()], [900, 1070, 0.9, O.haie()], [530, 700, 1, O.projecteur(1)], [950, 1390, 1, O.projecteur(1)], [70, 830, 0.95, O.cone()], [60, 660, 0.95, O.haie()], [880, 1490, 0.9, O.cone()], [160, 960, 0.85, O.fanions(320)]] },
    ],
  },
];

/** La mer d'un côté de l'écran, avec son écume. */
function mer(cote) {
  const vague = (dx) => (cote === 'droite'
    ? `M1040 520C920 500 800 560 ${780 + dx} 640C${750 + dx} 740 ${840 + dx} 790 ${790 + dx} 880C${760 + dx} 960 880 1010 1040 1000Z`
    : `M-40 1000C90 980 ${240 - dx} 1010 ${270 - dx} 1090C${300 - dx} 1170 ${240 - dx} 1210 ${290 - dx} 1270C${310 - dx} 1350 120 1390 -40 1370Z`);
  return forme(vague(-34), '#F3CB84') + forme(vague(-16), '#FFFFFF') + forme(vague(0), '#6FDDF2') + forme(vague(34), '#41C0EA') + (cote === 'droite'
    ? trait('M850 700q18 -14 36 0t36 0M900 930q16 -12 32 0t32 0M880 640q14 -10 28 0', '#FFFFFF', 6, { opacity: 0.7 }) : trait('M40 1060q18 -14 36 0t36 0M60 1330q16 -12 32 0t32 0M170 1180q14 -10 28 0', '#FFFFFF', 6, { opacity: 0.7 }));
}

/** Une rivière qui passe sous la piste, avec son petit pont. */
function riviere(y, [clair, moyen, rive]) {
  const d = `M-60 ${y - 20}C160 ${y - 70} 300 ${y + 50} 520 ${y}S860 ${y - 60} 1060 ${y + 10}`;
  const x = pisteX(y);
  const planches = Array.from({ length: 6 }, (_, i) => rect(x - 128, y - 80 + i * 27, 256, 23, 6, i % 2 ? '#D09A62' : '#E2B07E') + rect(x - 128, y - 62 + i * 27, 256, 6, 3, '#A8683C')).join('');
  return { eau: trait(d, rive, 128) + trait(d, moyen, 104) + trait(`M-60 ${y - 34}C160 ${y - 84} 300 ${y + 36} 520 ${y - 14}S860 ${y - 74} 1060 ${y - 4}`, clair, 26, { opacity: 0.8, strokeDasharray: '120 90' }),
    pont: planches + [-1, 1].map((c) => trait(`M${x + c * 128} ${y - 96}V${y + 84}`, '#7A4630', 13) + [-90, -4, 80].map((k) => rect(x + c * 128 - 9, y + k - 26, 18, 36, 6, '#95583C')).join('')).join('') };
}

async function dessinerMondes() {
  await Promise.all(MONDES.flatMap((m, i) => m.versions.map(async (v, j) => {
    const alea = hasard(i * 10 + j + 3);
    const eau = v.riviere ? riviere(v.riviere, m.riviere) : null;
    const objets = (typeof v.objets === 'function' ? v.objets(alea) : v.objets).slice().sort((a, b) => a[1] - b[1]);
    const sol = forme(SOL, m.sol) + decoupe(forme(SOL, '#fff'),
      vagues([[640, 60, 130], [1010, -50, 150], [1400, 70, 140]], m.relief[0], 0.55) + vagues([[830, -40, 60], [1240, 50, 60]], m.relief[1], 0.6)
      + semer(alea, m.combien, 26, m.semis) + (v.mer ? mer(v.mer) : '') + (v.dessous ?? '') + (eau ? eau.eau : '') + m.chemin + (eau ? eau.pont : ''));
    // L'ombre du bord sur le décor de derrière, puis le liseré clair.
    const relief = forme(`${bord(-16)}V${HAUT + 200}H-20Z`, '#0B1240', { opacity: 0.1 });
    const lisere = decoupe(forme(SOL, '#fff'), trait(bord(4), m.relief[1], 12, { opacity: 0.8 }));
    await enregistrer(`monde-${i}-${'ab'[j]}`, L, H, 1000, (v.fond ?? '') + relief + sol + lisere + objets.map(([x, y, k, s]) => en(x, y, k, s)).join(''));
  })));
}

module.exports = { dessinerMondes, MONDES, chemin, pisteX };
