// Les objets du voyage. Chacun est dessiné debout, son pied en (0, 0), à l'échelle 100 = une unité de la carte.
const { oeuf, rond, rect, forme, trait, groupe, en, ombre, texte, decoupe, relief } = require('./crayon.cjs');

const BLANC = '#FFFFFF', NUIT = '#1C1840', CORAIL = '#FF6B4A', CORAIL2 = '#DE4A2C', JAUNE = '#FFC928', JAUNE2 = '#E3A300', BLEU = '#3F55FF', BLEU2 = '#2A38D8', LILAS = '#A88BFF', ROSE = '#FF86B4';

// --- Les plantes ---
const boules = (l, c) => l.map(([x, y, r]) => rond(x, y, r, c)).join('');
const arbre = ([clair, moyen, fonce] = ['#6FDC8C', '#3FBF74', '#2A9A62'], tronc = '#9A5B3C') => {
  const f = [[0, -178, 74], [-58, -132, 58], [58, -132, 58], [0, -108, 60]];
  return ombre(8, 0, 88) + rect(-15, -92, 30, 96, 10, tronc) + rect(3, -92, 12, 96, 6, '#0B1240', { opacity: 0.18 })
    + boules(f, fonce) + groupe(boules(f, moyen), 'translate(-5 -10) scale(0.95)') + groupe(boules([[-20, -196, 48], [-62, -150, 34]], clair), 'translate(0 0)');
};
const buisson = ([clair, moyen, fonce] = ['#6FDC8C', '#3FBF74', '#2A9A62'], fleurs) => ombre(0, 0, 72, 14) + forme('M-72 2C-92 -34 -58 -62 -36 -52C-28 -88 30 -88 38 -54C64 -64 92 -34 72 2Z', fonce) + forme('M-66 -8C-82 -38 -54 -60 -34 -50C-26 -82 24 -84 34 -52C56 -60 80 -36 64 -8Z', moyen) + oeuf(-14, -56, 20, 10, clair)
  + (fleurs ? [[-42, -28], [-10, -40], [26, -30], [48, -18], [6, -14]].map(([x, y]) => rond(x, y, 7.5, fleurs) + rond(x, y, 3, JAUNE)).join('') : '');
const sapin = ([clair, moyen, fonce] = ['#3FAE8A', '#1F8A70', '#14675A'], neige = false, h = 1) => {
  const etage = (y, l, e) => forme(`M0 ${y - e}L${l} ${y - 8}Q${l + 6} ${y + 6} ${l - 14} ${y + 6}H${14 - l}Q${-l - 6} ${y + 6} ${-l} ${y - 8}Z`, moyen) + forme(`M0 ${y - e}L${l} ${y - 8}Q${l + 6} ${y + 6} ${l - 14} ${y + 6}H8Q18 ${y - e / 2} 0 ${y - e}Z`, fonce)
    + (neige ? forme(`M0 ${y - e}L${l * 0.56} ${y - e * 0.44}Q${l * 0.36} ${y - e * 0.3} ${l * 0.2} ${y - e * 0.46}Q0 ${y - e * 0.22} ${-l * 0.2} ${y - e * 0.46}Q${-l * 0.36} ${y - e * 0.3} ${-l * 0.56} ${y - e * 0.44}Z`, BLANC) : forme(`M0 ${y - e}L${-l * 0.5} ${y - e * 0.42}Q${-l * 0.2} ${y - e * 0.5} 0 ${y - e}Z`, clair, { opacity: 0.7 }));
  return ombre(6, 0, 74) + rect(-12, -34, 24, 38, 7, '#7A4630') + groupe(etage(-28, 82, 120) + etage(-88, 66, 110) + etage(-146, 48, 106), `scale(1 ${h})`);
};
const palmier = () => {
  const feuille = (r, k, c) => groupe(forme('M0 0Q48 -46 112 -8Q96 -6 88 4Q78 -4 66 6Q54 -4 42 4Q24 -6 0 0Z', c), `translate(34 -232) rotate(${r}) scale(${k} 1)`);
  return ombre(0, 0, 60) + trait('M0 0Q-14 -120 34 -232', '#B87A4B', 24) + trait('M2 -30l-16 -3M0 -70l-16 0M4 -112l-16 4M12 -152l-15 6M22 -190l-14 8', '#8F5932', 6)
    + feuille(24, 1, '#1C9C78') + feuille(20, -1, '#1C9C78') + feuille(-52, 0.9, '#1C9C78') + feuille(-14, 1.08, '#34C795') + feuille(-16, -1.08, '#34C795') + feuille(48, -0.9, '#34C795') + rond(28, -222, 12, '#8F5932') + rond(46, -218, 11, '#A8683C');
};
const herbe = (c) => trait('M-10 0Q-14 -12 -18 -16M0 0V-22M10 0Q14 -12 18 -16', c, 6);
const fleur = (c, c2 = JAUNE) => trait('M0 0V-22', '#2A9A62', 5) + [0, 72, 144, 216, 288].map((a) => rond(9 * Math.cos(a * 0.01745), -28 + 9 * Math.sin(a * 0.01745), 7, c)).join('') + rond(0, -28, 5, c2);
const caillou = (c = '#C9CEE6', o = '#A3AACB') => forme('M-26 2Q-30 -18 -10 -24Q14 -28 26 -8Q30 2 20 2Z', o) + forme('M-23 -4Q-24 -18 -8 -22Q12 -26 20 -10Q0 -2 -23 -4Z', c);
const champignon = (c = CORAIL) => ombre(0, 0, 24, 6) + rect(-9, -30, 18, 32, 8, '#FFF1DE') + forme('M-34 -26Q-30 -62 0 -62Q30 -62 34 -26Q0 -14 -34 -26Z', c) + rond(-13, -42, 6, BLANC) + rond(9, -50, 5, BLANC) + rond(18, -34, 4.5, BLANC);

// --- Le parc ---
const banc = (c = CORAIL, c2 = CORAIL2) => ombre(0, 0, 92, 12) + [-62, 62].map((x) => rect(x - 6, -52, 12, 54, 4, '#4A4C78')).join('') + [-76, -58].map((y) => rect(-86, y - 8, 172, 13, 6, c) + rect(-86, y, 172, 5, 2.5, c2)).join('') + rect(-92, -34, 184, 14, 6, c) + rect(-92, -25, 184, 8, 4, c2);
const lampadaire = (allume = false) => (allume ? rond(0, -238, 62, '#FFE48A', { opacity: 0.28 }) : '') + ombre(0, 0, 26, 7) + rect(-6, -214, 12, 216, 5, '#4A4C78') + rect(-15, -12, 30, 14, 5, '#353761') + forme('M-24 -262H24L16 -212H-16Z', allume ? '#FFE48A' : '#FFF6D6') + rect(-30, -270, 60, 12, 6, '#353761') + rect(-19, -216, 38, 8, 4, '#353761');
const eau = (d, [clair, moyen, bord] = ['#9BE8FF', '#57C8F5', '#2FA3DC']) => groupe(forme(d, '#0B1240', { opacity: 0.1 }), 'translate(0 -8)') + forme(d, bord) + decoupe(forme(d, BLANC), groupe(forme(d, moyen), 'translate(0 16)') + groupe(forme(d, clair, { opacity: 0.45 }), 'translate(34 60) scale(0.72 0.6)'));
const canard = () => oeuf(0, 0, 40, 8, BLANC, { opacity: 0.6 }) + forme('M-34 -16Q-44 -30 -34 -32Q-18 -26 4 -26Q30 -26 26 -8Q20 2 0 2Q-28 2 -34 -16Z', BLANC) + rond(22, -38, 16, BLANC) + forme('M34 -42Q52 -40 50 -33Q42 -30 34 -32Z', '#FF9A3D') + rond(26, -41, 3.4, NUIT) + trait('M-14 -14Q0 -6 12 -14', '#D5DAF3', 5);
const kiosque = () => ombre(0, 4, 160, 26) + rect(-140, -26, 280, 32, 8, '#E9DDF9') + rect(-140, -8, 280, 14, 6, '#C7B6EA') + [-116, -44, 44, 116].map((x) => rect(x - 7, -150, 14, 128, 4, BLANC) + rect(x + 1, -150, 6, 128, 3, '#D5DAF3')).join('') + trait('M-116 -58H-44M44 -58H116', BLANC, 7) + forme('M-164 -144Q-60 -170 0 -252Q60 -170 164 -144Q0 -122 -164 -144Z', CORAIL) + forme('M0 -252Q60 -170 164 -144Q82 -131 30 -131Q34 -190 0 -252Z', CORAIL2) + rect(-3, -286, 6, 38, 3, '#353761') + forme('M3 -284L38 -272L3 -260Z', JAUNE);
const panier = () => ombre(0, 0, 40, 9) + rect(-7, -236, 14, 238, 6, '#4A4C78') + rect(-62, -296, 124, 84, 12, BLANC) + trait('M-28 -240V-270H28V-240', CORAIL, 7) + trait('M-26 -226H26', CORAIL, 9) + trait('M-22 -222L-14 -186M-7 -222V-186M7 -222V-186M22 -222L14 -186M-20 -204H20', BLANC, 4);
const nappe = () => forme('M-90 -10L-52 -62H78L96 -10Z', CORAIL) + decoupe(forme('M-90 -10L-52 -62H78L96 -10Z', BLANC), trait('M-60 -4L-26 -68M-14 -4L6 -68M34 -4L38 -68M80 -4L66 -68M-100 -28H100M-90 -48H90', BLANC, 8, { opacity: 0.75 })) + rect(-34, -66, 44, 30, 8, '#C98B52') + trait('M-30 -66Q-12 -92 6 -66', '#A56A38', 6) + rond(42, -34, 11, '#D9F24B') + rond(60, -28, 11, CORAIL2);
const cerfVolant = () => trait('M0 0Q-30 60 10 100T-10 190', BLANC, 4) + forme('M0 -70L48 -10L0 62L-48 -10Z', ROSE) + forme('M0 -70L48 -10H0Z', JAUNE) + forme('M0 62L-48 -10H0Z', BLEU);

// --- La ville ---
const immeuble = (l, h, c, c2, { toit = 'plat', store, lum = '#FFE9A8', etages } = {}) => {
  const n = etages ?? Math.round((h - 90) / 62), cols = Math.round(l / 54);
  const pas = l / cols;
  let f = ombre(10, 2, l * 0.58, 16) + rect(-l / 2, -h, l, h, 10, c) + rect(l / 2 - 26, -h, 26, h, 10, c2);
  if (toit === 'plat') f += rect(-l / 2 - 8, -h - 8, l + 16, 20, 8, c2) + rect(-l / 2 + 22, -h - 38, 40, 34, 5, c2);
  if (toit === 'pente') f += forme(`M${-l / 2 - 12} ${-h + 4}L${-l / 2 + 26} ${-h - 62}H${l / 2 - 26}L${l / 2 + 12} ${-h + 4}Z`, '#4A4C78') + rect(l / 2 - 66, -h - 92, 26, 50, 4, CORAIL2) + [-0.22, 0.22].map((k) => rect(l * k - 15, -h - 46, 30, 36, 8, lum)).join('');
  if (toit === 'jardin') f += rect(-l / 2 - 6, -h - 6, l + 12, 16, 7, c2) + boules([[-l / 4, -h - 18, 24], [0, -h - 24, 30], [l / 4, -h - 16, 22]], '#3FBF74') + boules([[-l / 4 - 4, -h - 24, 14], [-4, -h - 32, 18]], '#6FDC8C');
  for (let i = 0; i < n; i++) for (let j = 0; j < cols; j++) { const x = -l / 2 + pas * (j + 0.5) - 15, y = -h + 34 + i * 62; f += rect(x, y, 30, 38, 6, (i * 3 + j * 5) % 4 ? '#5E6FD8' : lum) + forme(`M${x + 4} ${y + 24}L${x + 18} ${y + 4}h7L${x + 4} ${y + 34}Z`, BLANC, { opacity: 0.3 }); }
  const bas = store ? rect(-l / 2 + 14, -62, l - 40, 62, 4, '#3B3D74') + rect(-l / 2 + 22, -52, l - 98, 38, 4, lum) + rect(l / 2 - 66, -50, 28, 50, 4, '#5E6FD8') + Array.from({ length: 6 }, (_, i) => { const w = (l - 24) / 6; return forme(`M${-l / 2 + 4 + i * w} -80h${w}v22q${-w / 2} 16 ${-w} 0Z`, i % 2 ? BLANC : store); }).join('') : rect(-18, -58, 36, 58, 8, '#3B3D74') + rond(9, -28, 4, JAUNE);
  return f + bas;
};
const feuTricolore = () => ombre(0, 0, 22, 6) + rect(-6, -190, 12, 192, 5, '#353761') + rect(-22, -258, 44, 96, 14, '#353761') + rond(0, -238, 11, '#6A6C95') + rond(0, -211, 11, '#6A6C95') + rond(0, -184, 11, '#7FF0D0');
const voiture = (c = CORAIL, c2 = CORAIL2) => ombre(0, 2, 108, 14) + forme('M-104 -14V-44Q-100 -58 -82 -60L-56 -92Q-48 -100 -34 -100H26Q40 -100 50 -90L72 -62Q104 -58 104 -40V-14Z', c) + forme('M-104 -30H104V-10H-104Z', c2) + forme('M-64 -62L-44 -86H-8V-62ZM2 -62V-86H28L50 -62Z', '#CFEBFF') + [-58, 58].map((x) => rond(x, -12, 22, NUIT) + rond(x, -12, 10, '#C9CEE6')).join('') + rect(92, -50, 12, 13, 5, '#FFE48A');
const velo = () => ombre(0, 0, 74, 9) + [-44, 44].map((x) => rond(x, -28, 27, 'none', { stroke: NUIT, strokeWidth: 7 })).join('') + trait('M-44 -28L-20 -70H26L44 -28M-20 -70L2 -28H-44M2 -28L26 -70M26 -70L20 -92H38M-20 -70L-24 -84M-38 -86H-12', '#2BB790', 8);
const borne = () => ombre(0, 0, 26, 7) + rect(-17, -58, 34, 60, 8, CORAIL) + rect(-22, -64, 44, 12, 6, CORAIL2) + rect(-11, -80, 22, 20, 9, CORAIL) + rect(-27, -44, 54, 16, 7, CORAIL2) + rect(-21, -10, 42, 12, 5, CORAIL2);
const terrasse = (c = LILAS) => ombre(0, 0, 90, 14) + rect(-4, -190, 8, 192, 4, '#C9CEE6') + forme('M-96 -160Q-80 -226 0 -232Q80 -226 96 -160Q72 -172 48 -160Q24 -172 0 -160Q-24 -172 -48 -160Q-72 -172 -96 -160Z', c) + forme('M-48 -160Q-44 -210 0 -232Q44 -210 48 -160Q24 -172 0 -160Q-24 -172 -48 -160Z', BLANC) + rect(-46, -62, 92, 12, 6, BLANC) + rect(-46, -55, 92, 6, 3, '#C9CEE6') + [-78, 78].map((x) => rect(x - 20, -40, 40, 9, 4, '#4A4C78') + trait(`M${x - 14} -34V0M${x + 14} -34V0M${x + Math.sign(x) * 18} -40V-78`, '#4A4C78', 6)).join('') + rect(-26, -78, 14, 17, 4, CORAIL) + rect(12, -78, 14, 17, 4, BLEU);
const metro = () => ombre(0, 0, 40, 8) + rect(-6, -180, 12, 182, 5, '#2A9A62') + rond(0, -200, 40, JAUNE) + rond(0, -200, 40, 'none', { stroke: '#2A9A62', strokeWidth: 8 }) + texte('M', 0, -178, 62, NUIT);
const bus = () => ombre(0, 2, 170, 16) + rect(-168, -150, 336, 138, 26, '#2BB790') + rect(-168, -54, 336, 42, 14, '#1F9A78') + [-140, -78, -16, 46].map((x) => rect(x, -130, 52, 50, 9, '#CFEBFF')).join('') + rect(108, -130, 48, 96, 9, '#CFEBFF') + trait('M132 -130V-34', '#1F9A78', 5) + [-92, 88].map((x) => rond(x, -14, 26, NUIT) + rond(x, -14, 12, '#C9CEE6')).join('') + rect(-150, -46, 24, 12, 5, '#FFE48A');

// --- La plage ---
const parasol = (c = CORAIL, d = BLANC) => ombre(20, 2, 96, 18) + groupe(rect(-5, -200, 10, 202, 5, BLANC) + forme('M-116 -168Q-96 -260 0 -264Q96 -260 116 -168Q58 -186 0 -168Q-58 -186 -116 -168Z', c) + forme('M-58 -178Q-46 -250 0 -264Q46 -250 58 -178Q28 -182 0 -168Q-28 -182 -58 -178Z', d) + rond(0, -266, 8, c), 'rotate(9)');
const serviette = (c = BLEU, d = BLANC) => forme('M-74 0L-46 -56H78L58 0Z', c) + decoupe(forme('M-74 0L-46 -56H78L58 0Z', c), trait('M-90 -18H100M-90 -40H100', d, 9));
const planche = (c = ROSE, c2 = BLANC) => ombre(0, 0, 32, 8) + forme('M0 -236Q42 -160 30 -40Q22 4 0 4Q-22 4 -30 -40Q-42 -160 0 -236Z', c) + forme('M0 -236Q42 -160 30 -40Q22 4 0 4Z', '#0B1240', { opacity: 0.12 }) + trait('M0 -226V-4', c2, 5) + trait('M-34 -110Q0 -92 34 -110M-33 -86Q0 -68 33 -86', c2, 9);
const poste = () => ombre(0, 4, 104, 18) + trait('M-62 0L-46 -108M62 0L46 -108M-58 -20L52 -90M58 -20L-52 -90', '#D8BB88', 12) + rect(-80, -122, 160, 18, 6, '#F1D9B0') + rect(-62, -214, 124, 94, 6, BLANC) + rect(-62, -214, 124, 94, 6, CORAIL, { opacity: 0.0 }) + [-62, -20, 22].map((x) => rect(x, -214, 20, 94, 0, CORAIL)).join('') + rect(-22, -184, 44, 40, 6, '#CFEBFF') + forme('M-86 -208L0 -262L86 -208Z', BLEU) + forme('M0 -262L86 -208H20Z', BLEU2) + rect(46, -312, 6, 60, 3, '#4A4C78') + forme('M52 -310L96 -296L52 -280Z', JAUNE);
const chateau = () => ombre(0, 0, 76, 13) + forme('M-72 0L-64 -52H-34V-66H34V-52H64L72 0Z', '#F0C077') + forme('M20 0V-66H34V-52H64L72 0Z', '#DBA154') + [-50, 0, 50].map((x, i) => rect(x - 16, i === 1 ? -108 : -84, 32, 60, 3, i === 2 ? '#E5B066' : '#F7CF8D') + [-12, 0, 12].map((d) => rect(x + d - 4, (i === 1 ? -108 : -84) - 9, 8, 12, 2, i === 2 ? '#E5B066' : '#F7CF8D')).join('')).join('') + forme('M-12 0V-22Q0 -36 12 -22V0Z', '#B97F38') + rect(-2, -146, 4, 34, 2, '#4A4C78') + forme('M2 -145L30 -136L2 -126Z', CORAIL);
const ballon = () => ombre(0, 0, 30, 7) + rond(0, -30, 32, BLANC) + decoupe(rond(0, -30, 32, BLANC), forme('M0 -30L-40 -60L-10 -70ZM0 -30L40 -56L44 -20ZM0 -30L-10 10L-46 -8Z', CORAIL) + forme('M0 -30L-10 -70L40 -56ZM0 -30L44 -20L-10 10Z', BLEU, { opacity: 0.9 }) + oeuf(8, 6, 40, 14, '#0B1240', { opacity: 0.16 })) + rond(0, -30, 6, BLANC);
const voilier = (c = CORAIL) => oeuf(0, 2, 74, 9, BLANC, { opacity: 0.55 }) + forme('M-62 -26H64Q52 2 34 2H-38Q-56 2 -62 -26Z', BLANC) + forme('M-58 -14H60Q50 2 34 2H-38Q-52 2 -58 -14Z', c) + rect(-3, -160, 6, 136, 3, '#8F5932') + forme('M8 -154Q66 -96 62 -38H8Z', c) + forme('M-8 -136Q-50 -84 -48 -38H-8Z', '#FFF1DE');
const crabe = () => ombre(0, 0, 36, 7) + trait('M-26 -12L-42 -2M-24 -8L-34 4M26 -12L42 -2M24 -8L34 4M-26 -24L-42 -38M26 -24L42 -38', CORAIL2, 6) + [-46, 46].map((x) => rond(x, -44, 11, CORAIL)).join('') + oeuf(0, -18, 32, 19, CORAIL) + [-10, 10].map((x) => rond(x, -40, 8, BLANC) + rond(x, -40, 4, NUIT)).join('') + trait('M-8 -14Q0 -8 8 -14', NUIT, 4);
const etoile = (c = '#FFB13D') => forme('M0 -28L8 -10L28 -8L13 6L17 26L0 16L-17 26L-13 6L-28 -8L-8 -10Z', c, { stroke: c, strokeWidth: 8, strokeLinejoin: 'round' }) + [[0, -12], [-9, 0], [9, 0]].map(([x, y]) => rond(x, y, 2.6, BLANC)).join('');

// --- La forêt ---
const tente = (c = '#FF9A3D', c2 = '#DE7A1E') => ombre(0, 2, 132, 20) + forme('M-116 2L-20 -146L30 -146L124 2Z', c2) + forme('M-116 2L-20 -146L58 2Z', c) + forme('M-56 2L-20 -96L16 2Z', NUIT) + forme('M-20 -96L16 2H36Z', '#FFD9A8') + trait('M-20 -146L-26 -160M-116 2L-134 8M124 2L140 8', '#7A4630', 6);
const feuDeCamp = () => rond(0, -26, 78, '#FFD36B', { opacity: 0.28 }) + ombre(0, 2, 50, 11) + forme('M0 -92Q34 -52 28 -22Q22 2 0 2Q-22 2 -28 -22Q-32 -46 -12 -58Q-8 -76 0 -92Z', '#FF7A1A') + forme('M2 -56Q20 -34 15 -14Q10 0 0 0Q-14 0 -14 -16Q-14 -34 2 -56Z', '#FFD36B') + groupe(rect(-46, -10, 92, 17, 8, '#7A4630'), 'rotate(12)') + groupe(rect(-46, -10, 92, 17, 8, '#95583C'), 'rotate(-12)') + [-52, -30, 30, 52].map((x) => en(x, 8, 0.55, caillou())).join('');
const souche = () => ombre(0, 0, 52, 11) + forme('M-40 -46H40L48 2Q0 12 -48 2Z', '#95583C') + oeuf(0, -46, 40, 15, '#E2B07E') + oeuf(0, -46, 25, 9, 'none', { stroke: '#B87A4B', strokeWidth: 4 }) + oeuf(0, -46, 10, 3.6, 'none', { stroke: '#B87A4B', strokeWidth: 4 }) + trait('M-24 -26V-8M10 -24V0M28 -28V-10', '#7A4630', 5);
const tronc = () => ombre(0, 2, 104, 12) + rect(-96, -44, 180, 46, 23, '#95583C') + rect(-96, -18, 180, 20, 10, '#7A4630') + oeuf(78, -21, 17, 23, '#E2B07E') + oeuf(78, -21, 9, 13, 'none', { stroke: '#B87A4B', strokeWidth: 4 }) + forme('M-80 -40Q-60 -58 -30 -44Q-10 -56 6 -42Z', '#5FC98E') + en(-52, -42, 0.7, champignon('#FFB13D'));
const renard = () => ombre(0, 0, 46, 9) + forme('M22 -8Q78 -4 74 -52Q58 -34 34 -34Z', '#F0762E') + forme('M74 -52Q58 -46 60 -30Q74 -34 74 -52Z', BLANC) + forme('M-30 2Q-34 -46 0 -48Q34 -46 32 2Z', '#F0762E') + forme('M-14 2Q-14 -30 0 -32Q14 -30 14 2Z', BLANC) + forme('M-40 -74L-34 -112L-12 -92H12L34 -112L40 -74Q28 -42 0 -40Q-28 -42 -40 -74Z', '#F0762E') + forme('M-38 -72Q-16 -74 0 -54Q16 -74 38 -72Q26 -42 0 -40Q-26 -42 -38 -72Z', BLANC) + [-15, 15].map((x) => rond(x, -74, 5, NUIT)).join('') + oeuf(0, -50, 7, 5, NUIT);
const flechage = () => ombre(0, 0, 28, 7) + rect(-7, -160, 14, 162, 5, '#7A4630') + forme('M-52 -150H44L66 -130L44 -110H-52Z', '#E2B07E') + forme('M52 -100H-40L-62 -82L-40 -64H52Z', '#D09A62') + trait('M-34 -130H30M-26 -82H36', '#95583C', 6);
const pont = (l) => rect(-l / 2, -30, l, 60, 6, '#B87A4B');

// --- La neige ---
const chalet = () => ombre(0, 4, 150, 20) + rect(-112, -130, 224, 134, 6, '#B87A4B') + trait('M-112 -104H112M-112 -76H112M-112 -48H112M-112 -20H112', '#95583C', 5) + rect(-18, -72, 46, 76, 6, '#7A4630') + rond(17, -34, 4, JAUNE) + [-84, 52].map((x) => rect(x, -92, 40, 40, 5, '#FFE48A') + trait(`M${x + 20} -92V-52M${x} -72H${x + 40}`, '#7A4630', 5)).join('') + rect(58, -244, 34, 70, 4, '#C9566B') + forme('M-150 -118L0 -238L150 -118L128 -100L0 -200L-128 -100Z', '#7A4630') + forme('M-158 -128Q-150 -150 0 -262Q150 -150 158 -128Q140 -110 118 -132Q84 -124 60 -166Q34 -164 0 -204Q-34 -164 -60 -166Q-84 -124 -118 -132Q-140 -110 -158 -128Z', BLANC) + rect(54, -254, 42, 16, 7, BLANC) + [[84, -286, 14], [100, -316, 19], [92, -352, 24]].map(([x, y, r]) => rond(x, y, r, BLANC, { opacity: 0.75 })).join('');
const bonhomme = () => ombre(0, 2, 56, 12) + rond(0, -36, 42, BLANC) + decoupe(rond(0, -36, 42, BLANC), oeuf(14, -8, 46, 22, '#CFDDF7')) + rond(0, -96, 31, BLANC) + decoupe(rond(0, -96, 31, BLANC), oeuf(10, -72, 32, 14, '#CFDDF7')) + trait('M-38 -52L-72 -78M38 -52L72 -84', '#7A4630', 6) + rect(-30, -80, 60, 14, 7, CORAIL) + rect(8, -76, 15, 36, 6, CORAIL2) + forme('M0 -100L28 -92L0 -88Z', '#FF9A3D') + [-11, 11].map((x) => rond(x, -104, 4.2, NUIT)).join('') + forme('M-28 -118Q-26 -150 0 -150Q26 -150 28 -118Z', BLEU) + rect(-33, -126, 66, 14, 7, BLANC) + rond(0, -152, 10, BLANC);
const pylone = () => ombre(0, 0, 34, 8) + trait('M0 0V-300', '#6A73A8', 14) + trait('M-62 -292H62', '#6A73A8', 12) + trait('M-240 -330L-58 -300L62 -300L300 -262', '#4A4C78', 5) + groupe(trait('M0 0V44', '#4A4C78', 6) + rect(-34, 44, 68, 62, 16, CORAIL) + rect(-25, 53, 50, 26, 8, '#CFEBFF'), 'translate(-150 -314)');
const skis = () => ombre(0, 0, 34, 7) + groupe(rect(-9, -190, 17, 194, 8, BLEU) + rect(-9, -60, 17, 18, 0, BLANC), 'rotate(-9)') + groupe(rect(-9, -190, 17, 194, 8, CORAIL) + rect(-9, -60, 17, 18, 0, BLANC), 'rotate(9)');
const fanion = (c = CORAIL) => ombre(0, 0, 14, 4) + rect(-4, -130, 8, 132, 4, '#6A73A8') + forme('M4 -128L56 -108L4 -88Z', c);
const montagne = (l, h) => forme(`M${-l / 2} 0Q${-l / 4} ${-h * 0.62} ${-l * 0.08} ${-h * 0.94}Q0 ${-h * 1.06} ${l * 0.1} ${-h * 0.9}Q${l / 4} ${-h * 0.5} ${l / 2} 0Z`, '#8FA6E6') + forme(`M${l * 0.02} ${-h}Q${l * 0.08} ${-h} ${l * 0.1} ${-h * 0.9}Q${l / 4} ${-h * 0.5} ${l / 2} 0H${l * 0.12}Q${l * 0.2} ${-h * 0.4} ${l * 0.02} ${-h}Z`, '#7289D2') + forme(`M${-l * 0.2} ${-h * 0.7}Q${-l * 0.1} ${-h * 0.95} 0 ${-h}Q${l * 0.1} ${-h} ${l * 0.21} ${-h * 0.62}Q${l * 0.14} ${-h * 0.5} ${l * 0.08} ${-h * 0.64}Q0 ${-h * 0.42} ${-l * 0.07} ${-h * 0.62}Q${-l * 0.14} ${-h * 0.52} ${-l * 0.2} ${-h * 0.7}Z`, BLANC);

// --- Le stade ---
/** Une tribune pleine de monde. `alea` : le tirage du dessin. */
const tribune = (l, rangs, alea, c = '#4B3BB8', c2 = '#372A94') => {
  const teintes = [CORAIL, JAUNE, '#7FF0D0', ROSE, BLANC, '#8FD6FF', LILAS], peaux = ['#FFDCC8', '#EDB07C', '#C98A58', '#96603C', '#6A4230'];
  let f = ombre(0, 6, l * 0.54, 20);
  for (let r = rangs - 1; r >= 0; r--) {
    const y = -34 - r * 50;
    f += rect(-l / 2 + r * 5, y - 4, l - r * 10, 58, 8, r % 2 ? c : c2);
    for (let x = -l / 2 + 30 + r * 5; x < l / 2 - 20 - r * 5; x += 39) {
      const px = x + alea(-4, 4), saute = alea() > 0.62 ? 12 : 0, t = teintes[Math.floor(alea(0, 7))], p = peaux[Math.floor(alea(0, 5))];
      f += (saute ? trait(`M${px - 12} ${y - 12}L${px - 17} ${y - 50}M${px + 12} ${y - 12}L${px + 17} ${y - 50}`, p, 7) : '') + rect(px - 14, y - 22 - saute, 28, 42, 12, t) + rond(px, y - 32 - saute, 12.5, p) + forme(`M${px - 13} ${y - 33 - saute}Q${px - 12} ${y - 48 - saute} ${px} ${y - 48 - saute}Q${px + 12} ${y - 48 - saute} ${px + 13} ${y - 33 - saute}Q${px} ${y - 41 - saute} ${px - 13} ${y - 33 - saute}Z`, ['#2A2433', '#5A3524', '#D9622B', '#F2C458'][Math.floor(alea(0, 4))]);
    }
    f += rect(-l / 2 + r * 5, y + 8, l - r * 10, 12, 5, '#6A5AE0');
  }
  return f + rect(-l / 2 - 6, -30, l + 12, 34, 8, '#6A5AE0') + rect(-l / 2 - 6, -10, l + 12, 14, 6, c2);
};
const projecteur = (sens = 1) => groupe(forme('M-40 -330L-330 30Q-130 130 70 30L40 -300Z', '#FFF6C9', { opacity: 0.13 }), `scale(${sens} 1)`) + ombre(0, 0, 32, 8) + trait('M-10 0L-4 -300M10 0L4 -300M-9 -60L8 -110M9 -110L-7 -160M-6 -200L6 -250', '#8C83D6', 7) + rect(-62, -372, 124, 78, 12, '#2B2766') + [-36, 0, 36].map((x) => [-352, -316].map((y) => rond(x, y + 2, 14.5, '#FFF6C9') + rond(x, y + 2, 8, BLANC)).join('')).join('');
const ecranGeant = () => ombre(0, 2, 120, 14) + rect(-92, -96, 14, 98, 4, '#8C83D6') + rect(78, -96, 14, 98, 4, '#8C83D6') + rect(-130, -262, 260, 176, 16, '#2B2766') + rect(-116, -248, 232, 148, 8, '#7FF0D0') + rect(-116, -248, 232, 40, 8, '#2BB790') + texte('ALLEZ !', 0, -130, 92, NUIT);
const haie = () => ombre(0, 0, 54, 7) + rect(-46, -60, 8, 62, 3, '#C9CEE6') + rect(38, -60, 8, 62, 3, '#C9CEE6') + rect(-54, -78, 108, 22, 5, BLANC) + rect(-54, -78, 26, 22, 5, CORAIL) + rect(28, -78, 26, 22, 5, CORAIL) + rect(-10, -78, 20, 22, 0, CORAIL);
const fanions = (l, c = [CORAIL, JAUNE, '#7FF0D0', ROSE]) => trait(`M${-l / 2} 0Q0 50 ${l / 2} 0`, BLANC, 5) + Array.from({ length: 9 }, (_, i) => { const t = (i + 0.5) / 9, x = -l / 2 + l * t, y = 100 * t * (1 - t); return forme(`M${x - 17} ${y}h34L${x} ${y + 38}Z`, c[i % c.length]); }).join('');
const cone = () => ombre(0, 0, 28, 6) + rect(-28, -8, 56, 11, 4, CORAIL2) + forme('M-20 -6L-7 -62Q0 -70 7 -62L20 -6Z', CORAIL) + forme('M-14.5 -30L-10.5 -46H10.5L14.5 -30Z', BLANC);

module.exports = { arbre, buisson, sapin, palmier, herbe, fleur, caillou, champignon, banc, lampadaire, eau, canard, kiosque, panier, nappe, cerfVolant, immeuble, feuTricolore, voiture, velo, borne, terrasse, metro, bus, parasol, serviette, planche, poste, chateau, ballon, voilier, crabe, etoile, tente, feuDeCamp, souche, tronc, renard, flechage, pont, chalet, bonhomme, pylone, skis, fanion, montagne, tribune, projecteur, ecranGeant, haie, fanions, cone,
  BLANC, NUIT, CORAIL, CORAIL2, JAUNE, JAUNE2, BLEU, BLEU2, LILAS, ROSE };
