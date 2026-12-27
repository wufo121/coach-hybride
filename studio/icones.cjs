// Les icônes à toucher : lieu, matériel, régime, aliments. Chacune tient dans un carré de 100 × 100, le sol à 90.
const { oeuf, rond, rect, forme, trait, groupe, en, ombre, texte, decoupe, hasard, enregistrer } = require('./crayon.cjs');

const BLEU = '#3F55FF', BLEU2 = '#2A38D8', NUIT = '#2B2A63', NUIT2 = '#1C1B49', BLANC = '#FFFFFF', JAUNE = '#FFC928', CORAIL = '#FF6B4A', CORAIL2 = '#DE4A2C';
const ACIER = '#AEB4D6', ACIER2 = '#7E85B0', ACIER3 = '#DDE1F4', VERT = '#4CB944', VERT2 = '#2F8F35', VERT3 = '#8FDB6B', BOIS = '#C98A58';
const sol = (l = 32, y = 90) => ombre(50, y, l, 5, 0.16);
const tourne = (angle, dedans, x = 50, y = 50) => groupe(dedans, `rotate(${angle} ${x} ${y})`);

// --- Lieu ---
const haltereEnseigne = (x, y, k) => en(x, y, k, rect(-22, -4, 44, 8, 3, BLANC) + rect(-24, -14, 9, 28, 3, BLANC) + rect(15, -14, 9, 28, 3, BLANC) + rect(-31, -9, 6, 18, 3, BLANC) + rect(25, -9, 6, 18, 3, BLANC));
const salle = () => sol(42) + rect(10, 26, 80, 64, 5, '#C6D0FF') + rect(76, 26, 14, 64, 5, '#A3B1F5') + rect(6, 14, 88, 30, 7, BLEU2) + rect(6, 12, 88, 28, 7, BLEU) + haltereEnseigne(50, 26, 0.92)
  + rect(38, 52, 24, 38, 3, NUIT) + rect(41, 55, 8, 35, 2, '#7FA8FF') + rect(51, 55, 8, 35, 2, '#7FA8FF') + rect(16, 54, 16, 18, 3, BLANC) + rect(68, 54, 16, 18, 3, BLANC) + rect(18, 56, 12, 14, 2, '#7FA8FF') + rect(70, 56, 12, 14, 2, '#7FA8FF');
const maison = () => sol(40) + rect(68, 18, 11, 24, 2, '#B7472F') + rect(18, 44, 64, 46, 4, '#FFE7C2') + rect(70, 44, 12, 46, 4, '#F1CF9E') + forme('M50 10L94 48Q96 54 89 54H11Q4 54 6 48Z', CORAIL2) + forme('M50 8L90 44Q92 49 86 49H14Q8 49 10 44Z', CORAIL)
  + rect(41, 60, 18, 30, 4, BOIS) + rond(55, 76, 1.8, JAUNE) + rect(23, 60, 13, 14, 3, BLANC) + rect(25, 62, 9, 10, 2, '#7FA8FF') + rect(64, 60, 13, 14, 3, BLANC) + rect(66, 62, 9, 10, 2, '#7FA8FF');

// --- Matériel ---
const haltere = (c, c2) => rect(-17, -5, 34, 10, 3, ACIER) + rect(-17, 1, 34, 4, 2, ACIER2) + [-1, 1].map((s) => forme(`M${s * 16} -15L${s * 20} -19H${s * 31}L${s * 35} -14V14L${s * 31} 19H${s * 20}L${s * 16} 15Z`, c) + forme(`M${s * 16} 4H${s * 35}V14L${s * 31} 19H${s * 20}L${s * 16} 15Z`, c2)).join('');
const halteres = () => sol(38) + en(56, 34, 0.98, haltere('#5553A6', '#403E8A'), -18) + en(46, 68, 1.12, haltere(NUIT, NUIT2), 8);
const kettlebell = () => sol(28) + trait('M35 48C22 14 36 11 50 11C64 11 78 14 65 48', NUIT2, 11) + trait('M35 46C23 15 37 13 50 13C63 13 77 15 65 46', '#4A489A', 6)
  + forme('M50 34C70 34 80 48 80 62C80 76 72 90 62 90H38C28 90 20 76 20 62C20 48 30 34 50 34Z', NUIT) + decoupe(forme('M50 34C70 34 80 48 80 62C80 76 72 90 62 90H38C28 90 20 76 20 62C20 48 30 34 50 34Z', NUIT), oeuf(38, 52, 26, 26, '#403E8A')) + rond(50, 63, 14, CORAIL) + texte('16', 50, 71, 23, BLANC);
const barre = () => sol(44, 88) + rect(2, 47, 96, 5, 2.5, ACIER) + rect(2, 50, 96, 2.5, 1, ACIER2)
  + [0, 1].map((m) => groupe(rect(13, 17, 11, 66, 4, BLEU2) + rect(13, 17, 7, 66, 3.5, BLEU) + rect(25, 26, 8, 48, 3.5, CORAIL2) + rect(25, 26, 5, 48, 2.5, CORAIL) + rect(34, 44, 5, 11, 2, ACIER2) + rect(8, 44, 4, 11, 2, ACIER2), m ? 'translate(100 0) scale(-1 1)' : 'translate(0 0)')).join('');
const banc = () => sol(38) + trait('M30 60V86M20 87H40M66 60L74 86M64 87H84', NUIT, 6) + trait('M26 60H70', NUIT, 6) + trait('M60 60L72 36', ACIER2, 5)
  + tourne(-38, rect(42, 42, 54, 14, 6, BLEU2) + rect(42, 40, 54, 12, 6, BLEU), 46, 52) + rect(12, 48, 36, 14, 6, BLEU2) + rect(12, 46, 36, 12, 6, BLEU);
const traction = () => rect(6, 8, 88, 13, 4, '#D3A27A') + rect(6, 16, 88, 5, 2, '#B07F58') + [24, 76].map((x) => rect(x - 9, 12, 18, 12, 3, ACIER2) + rond(x - 4, 18, 1.7, BLANC) + rond(x + 4, 18, 1.7, BLANC) + rect(x - 3.5, 22, 7, 38, 2, ACIER2) + rect(x - 3.5, 22, 3, 38, 1, ACIER)).join('')
  + trait('M7 74L18 60H82L93 74', NUIT2, 8) + trait('M7 73L18 59H82L93 73', '#4A489A', 3) + trait('M9 71.500L15 64', CORAIL, 11) + trait('M91 71.500L85 64', CORAIL, 11) + trait('M34 60H42M58 60H66', CORAIL, 11);
const boucle = (c, c2, l) => trait('M0 -34C15 -34 13 -14 10 0C7 14 15 34 0 34C-15 34 -7 14 -10 0C-13 -14 -15 -34 0 -34Z', c2, l + 2) + trait('M0 -34C15 -34 13 -14 10 0C7 14 15 34 0 34C-15 34 -7 14 -10 0C-13 -14 -15 -34 0 -34Z', c, l - 1);
const elastiques = () => sol(36) + en(24, 49, 1, boucle(JAUNE, '#D99F0A', 5), -8) + en(49, 49, 1.06, boucle(CORAIL, CORAIL2, 8)) + en(76, 49, 1, boucle('#4FDDB4', '#23A982', 11), 8);
const corde = () => sol(36) + trait('M22 40C14 74 36 92 52 82C70 71 44 50 36 64C28 80 84 100 78 40', '#D99F0A', 6) + trait('M22 40C14 74 36 92 52 82C70 71 44 50 36 64C28 80 84 100 78 40', JAUNE, 3)
  + [[24, 8], [76, -8]].map(([x, a]) => en(x, 24, 1, rect(-6, -17, 12, 34, 5, CORAIL2) + rect(-6, -17, 8, 34, 4, CORAIL) + rect(-6, -6, 12, 3, 0, BLANC) + rect(-6, 2, 12, 3, 0, BLANC) + rect(-3, 15, 6, 6, 2, NUIT), a)).join('');
const rameur = () => sol(44) + trait('M8 74L66 66', ACIER2, 7) + trait('M8 72L66 64', ACIER, 3) + trait('M12 74V88M6 88H18M72 70L66 88M58 88H88M80 66L84 88', NUIT, 5)
  + rond(76, 50, 21, NUIT) + rond(76, 50, 16.5, '#5F6BB8') + Array.from({ length: 8 }, (_, i) => tourne(i * 45, rect(74.8, 34, 2.4, 16, 1, NUIT), 76, 50)).join('') + rond(76, 50, 5, CORAIL)
  + trait('M72 32L62 14', NUIT, 4) + tourne(-20, rect(50, 6, 20, 13, 3, NUIT) + rect(52, 8, 16, 9, 2, '#7FF0D0'), 60, 12) + trait('M58 46L36 46', ACIER2, 2.5) + rect(32, 34, 6, 24, 3, CORAIL)
  + tourne(-28, rect(52, 54, 6, 17, 2, ACIER2), 55, 62) + rect(23, 66, 14, 5, 2, NUIT) + rect(18, 58, 24, 10, 5, BLEU2) + rect(18, 57, 24, 8, 4, BLEU);

// --- Régime ---
const assiette = () => ombre(50, 60, 43, 34, 0.14) + rond(50, 50, 42, '#D9DEF3') + rond(50, 48.5, 42, BLANC) + rond(50, 48.5, 32, '#EEF0FB');
const feuille = (x, y, k, rot, c = VERT, c2 = VERT2) => en(x, y, k, forme('M0 22C-22 12 -20 -14 0 -28C20 -14 22 12 0 22Z', c) + forme('M0 22C22 12 20 -14 0 -28Z', c2) + trait('M0 30V-18M0 8L-9 0M0 8L9 0M0 -4L-7 -11M0 -4L7 -11', '#D7F5C2', 2), rot);
const steak = (x, y, k, rot = 0) => en(x, y, k, forme('M-26 4C-30 -16 -10 -24 8 -20C28 -16 30 4 18 16C6 26 -22 24 -26 4Z', '#8E3B2A') + forme('M-26 0C-30 -20 -10 -28 8 -24C28 -20 30 0 18 12C6 22 -22 20 -26 0Z', '#F6D9C4') + forme('M-21 -1C-24 -16 -8 -23 7 -19C22 -16 25 -1 15 8C5 16 -18 14 -21 -1Z', '#D9503F') + rond(-7, -5, 6, '#F6D9C4') + rond(-7, -5, 3, '#E5B79A') + trait('M6 -12C12 -10 14 -4 12 1', '#F2A391', 2.5), rot);
const omnivore = () => assiette() + feuille(68, 40, 0.72, 34) + feuille(60, 33, 0.62, 4, VERT3, VERT) + steak(43, 56, 0.98, -8) + rond(67, 65, 6.5, CORAIL) + rond(65, 63, 2, '#FFB3A0');
const vegetarien = () => assiette() + feuille(33, 47, 0.95, -38) + feuille(67, 47, 0.95, 38, VERT3, VERT) + feuille(50, 48, 1.12, 0);

// --- Viandes, poissons, œufs ---
const poulet = () => sol(34) + tourne(38, rect(45, 62, 10, 26, 4, '#F3E8D8') + rond(45, 88, 6.5, BLANC) + rond(55, 88, 6.5, '#F3E8D8') + forme('M50 4C74 4 80 28 72 46C67 58 58 66 55 72H45C42 66 33 58 28 46C20 28 26 4 50 4Z', '#C4702B') + decoupe(forme('M50 4C74 4 80 28 72 46C67 58 58 66 55 72H45C42 66 33 58 28 46C20 28 26 4 50 4Z', '#C4702B'), oeuf(43, 30, 24, 32, '#E5934A') + oeuf(36, 22, 7, 12, '#F6B878')) + trait('M58 48C62 44 64 40 65 35', '#A4571B', 3), 50, 48);
function boeufHache() {
  const h = hasard(5);
  const brins = Array.from({ length: 34 }, (_, i) => { const a = h(0, 6.28), r = Math.sqrt(h()) * 0.9, x = 50 + Math.cos(a) * r * 29, y = 47 + Math.sin(a) * r * 18, s = h(-1, 1) > 0 ? 1 : -1; return trait(`M${x - 7} ${y}q3.5 ${-5 * s} 7 0t7 0`, ['#E4574C', '#F07A6B', '#C93A35', '#F6A597'][i % 4], 4.6); }).join('');
  return sol(44, 86) + rect(6, 34, 88, 50, 12, '#C9CEE6') + rect(6, 30, 88, 48, 12, BLANC) + rect(12, 35, 76, 38, 9, '#E3E6F4') + forme('M18 56C14 36 30 24 50 24C70 24 86 36 82 56C78 72 22 72 18 56Z', '#B52F2B') + brins;
}
const pave = 'M10 50C16 32 34 22 54 24C74 26 90 36 92 48C92 56 84 64 74 66C52 70 30 72 18 66C10 62 8 56 10 50Z';
const saumon = () => sol(42, 84) + groupe(forme(pave, '#7D88A8'), 'translate(0 12)') + groupe(forme(pave, '#E9694A'), 'translate(0 7)') + forme(pave, '#FF9270')
  + decoupe(forme(pave, '#FF9270'), [0, 1, 2, 3, 4].map((i) => trait(`M${16 + i * 17} 74C${6 + i * 17} 58 ${18 + i * 17} 38 ${34 + i * 17} 20`, '#FFD3C2', 3.6)).join('')) + feuille(76, 27, 0.4, 58, VERT, VERT2);
const poissonDe = (c, c2) => forme('M-30 0C-18 -18 8 -18 20 -3L34 -14V14L20 3C8 18 -18 18 -30 0Z', c) + forme('M-30 0C-18 18 8 18 20 3L34 14V0H20Z', c2) + rond(-18, -3, 3, NUIT) + trait('M-8 -9C-4 -3 -4 3 -8 9', BLANC, 2.2);
const thon = () => sol(38) + tourne(-14, oeuf(56, 15, 35, 9.5, ACIER2) + oeuf(56, 13.5, 35, 9, ACIER3) + oeuf(56, 13.5, 26, 6, ACIER) + trait('M38 13H50', ACIER2, 3), 56, 15) + forme('M12 44V76C12 86 30 91 50 91S88 86 88 76V44Z', BLEU) + forme('M66 90C80 88 88 83 88 76V44H66Z', BLEU2) + rect(12, 43, 76, 6, 0, ACIER) + oeuf(50, 43, 38, 13, ACIER3) + oeuf(50, 44, 33, 10, '#A65F4E')
  + [[32, 43, -12], [47, 40, 8], [62, 43, -6], [42, 48, 10], [56, 49, -10]].map(([x, y, a]) => tourne(a, rect(x - 9, y - 4.5, 18, 9, 4, '#EDBBA4') + trait(`M${x - 5} ${y - 1}H${x + 5}`, '#CF8F78', 1.6), x, y)).join('') + en(47, 72, 0.62, poissonDe(BLANC, '#DDE3FF'));
const coquille = (x, y, k, c, c2, rot) => en(x, y, k, forme('M0 -32C17 -32 25 -4 25 8C25 24 13 32 0 32S-25 24 -25 8C-25 -4 -17 -32 0 -32Z', c2) + decoupe(forme('M0 -32C17 -32 25 -4 25 8C25 24 13 32 0 32S-25 24 -25 8C-25 -4 -17 -32 0 -32Z', c), oeuf(-4, -4, 24, 32, c)) + oeuf(-9, -10, 4, 8, BLANC, { opacity: 0.55 }), rot);
const oeufs = () => sol(40) + coquille(34, 47, 1, '#F2BE92', '#D99C6C', -10) + coquille(66, 58, 0.98, '#FFF6E8', '#E4D3BC', 14) + decoupe(forme('M66 26C83 26 91 54 91 66C91 82 79 90 66 90S41 82 41 66C41 54 49 26 66 26Z', BLANC), '') + en(66, 60, 0.9, forme('M0 -32C17 -32 25 -4 25 8C25 24 13 32 0 32S-25 24 -25 8C-25 -4 -17 -32 0 -32Z', '#DDE1F4') + forme('M0 -28C14 -28 21 -3 21 8C21 21 11 28 0 28S-21 21 -21 8C-21 -3 -14 -28 0 -28Z', BLANC) + rond(0, 7, 13, '#F5A800') + rond(-2, 5, 10.5, JAUNE), 14);

// --- Féculents et légumes secs ---
const bol = (c, c2, dedans) => sol(30) + dedans + forme('M8 48H92C92 72 76 88 62 88H38C24 88 8 72 8 48Z', c) + forme('M64 48H92C92 72 76 88 62 88H52C62 78 66 64 64 48Z', c2) + rect(5, 44, 90, 8, 4, c2) + rect(5, 43, 90, 6.5, 3, c);
function riz() {
  const h = hasard(11);
  const grains = Array.from({ length: 46 }, () => { const x = h(20, 80), haut = 46 - 30 * Math.sqrt(Math.max(0, 1 - ((x - 50) / 38) ** 2)); return tourne(h(0, 180), oeuf(x, h(haut + 3, 45), 5, 2, h() > 0.5 ? BLANC : '#D8DCEE'), x, h(haut + 3, 45)); }).join('');
  return bol(BLEU, BLEU2, forme('M12 46C14 22 32 12 50 12S86 22 88 46Z', '#EDEFF9') + decoupe(forme('M12 46C14 22 32 12 50 12S86 22 88 46Z', BLANC), grains)) + trait('M18 62C34 70 66 70 82 62', BLANC, 3, { opacity: 0.5 });
}
const penne = (x, y, rot, k = 1) => en(x, y, k, forme('M-34 -12H22L34 12H-22Z', '#B9782F') + forme('M-34 -12H22L31 6H-25Z', '#DDA558') + forme('M-32 -8H23L25 -4H-30Z', '#F0C681') + trait('M-28 0H26M-25 5H29', '#B9782F', 1.6) + oeuf(28, 0, 6.5, 13.5, '#F0C681', { transform: 'rotate(-26 28 0)' }) + oeuf(28, 0, 4, 9.5, '#7A4517', { transform: 'rotate(-26 28 0)' }), rot);
const pates = () => sol(40) + penne(50, 76, 0, 1.02) + penne(34, 47, -52, 0.98) + penne(66, 40, 34, 0.98);
const patateDouce = () => sol(42, 84) + forme('M4 62C8 44 26 30 48 26C62 23 70 34 66 48C60 66 40 80 22 80C10 80 2 74 4 62Z', '#9C4A3A') + decoupe(forme('M4 62C8 44 26 30 48 26C62 23 70 34 66 48C60 66 40 80 22 80C10 80 2 74 4 62Z', '#9C4A3A'), oeuf(28, 48, 36, 22, '#BE6248', { transform: 'rotate(-32 28 48)' })) + trait('M20 56L27 53M34 44L41 42M22 69L28 67', '#7E3528', 2.4)
  + oeuf(62, 40, 13, 17, '#8E3F31', { transform: 'rotate(24 62 40)' }) + oeuf(62.5, 40, 11, 15, '#FF9A3D', { transform: 'rotate(24 62 40)' }) + oeuf(75, 69, 20, 16, '#8E3F31') + oeuf(75, 67, 20, 15.5, '#9C4A3A') + oeuf(75, 66.5, 17, 12.8, '#FF9A3D') + oeuf(75, 66.5, 10, 7, '#FFB566') + trait('M75 62V71M69 66.500H81', '#F07F1E', 1.6);
const graines = (graine, dessin, n) => { const h = hasard(graine); const p = []; for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) { const x = 16 + (i + (r % 2) * 0.5) * (68 / (n - 0.5)), haut = 46 - 30 * Math.sqrt(Math.max(0, 1 - ((x - 50) / 40) ** 2)); const y = 20 + r * 8.5; if (y > haut + 1) p.push(dessin(x + h(-1.5, 1.5), y + h(-1, 1), h)); } return p.join(''); };
const lentilles = () => bol('#FFE7C2', '#E9C48F', forme('M12 46C14 24 32 15 50 15S86 24 88 46Z', '#4F5A26') + graines(3, (x, y, h) => tourne(h(-35, 35), oeuf(x, y + 1, 7.5, 4.6, '#4F5A26') + oeuf(x, y, 7.5, 4.3, h() > 0.35 ? '#8A9640' : '#A58B4C') + oeuf(x - 1.5, y - 1.2, 3.2, 1.3, '#C3CC7C'), x, y), 8));
const poisChiche = (x, y, k, rot) => en(x, y, k, rond(0, 1, 13, '#B9853A') + rond(-0.5, 0, 12, '#F0CB84') + forme('M-6 -9L0 -17L6 -9Z', '#F0CB84') + trait('M0 -10C2 -4 2 0 0 5', '#B9853A', 2.2) + oeuf(-6, -1, 2.5, 4, '#FFF0CC'), rot);
const poisChiches = () => bol(CORAIL, CORAIL2, [[50, 21, 10], [33, 28, -30], [67, 28, 35], [21, 41, -50], [41, 38, 15], [60, 39, -15], [79, 41, 50]].map(([x, y, a]) => poisChiche(x, y, 0.88, a)).join(''));

// --- Laitages, tofu, tartinable ---
const skyr = () => sol(30) + tourne(-24, oeuf(74, 20, 5, 7.5, ACIER) + rect(72.2, 25, 3.6, 26, 1.5, ACIER2), 74, 30) + forme('M18 34H82L75 84Q74 90 68 90H32Q26 90 25 84Z', '#DDE3F7') + forme('M18 34H66L60 90H32Q26 90 25 84Z', BLANC) + forme('M20.5 48H79.500L76 74H24Z', BLEU) + forme('M65 48H79.500L76 74H62Z', BLEU2) + texte('SKYR', 49.5, 69, 21, BLANC)
  + rect(14, 29, 72, 8, 4, '#C9D0EC') + forme('M20 30C20 18 34 20 38 14C42 6 56 6 58 14C66 14 80 18 80 30Z', BLANC) + trait('M34 25C42 18 52 26 62 20', '#D5DBF2', 3);
const cacahuete = (x, y, k, rot) => en(x, y, k, forme('M0 -22C10 -22 14 -14 12 -7C10 -2 10 2 12 7C14 15 10 22 0 22S-14 15 -12 7C-10 2 -10 -2 -12 -7C-14 -14 -10 -22 0 -22Z', '#C98A3E') + forme('M-2 -20C6 -20 9 -14 7 -7C5 -2 5 2 7 7C9 14 6 20 -2 20C-10 19 -12 13 -10 7C-8 2 -8 -2 -10 -7C-12 -13 -9 -19 -2 -20Z', '#E8B469') + trait('M-3 -14V-8M3 -12V-7M-3 8V14M3 7V12M0 -2V2', '#B4762C', 1.8), rot);
const beurreCacahuete = () => sol(32) + rect(20, 26, 60, 64, 11, '#A8642A') + rect(20, 26, 50, 64, 11, '#C98140') + rect(25, 32, 6, 50, 3, '#E0A266') + rect(20, 42, 60, 36, 0, '#FFF3DC') + rect(70, 42, 10, 36, 0, '#EBD9B8') + cacahuete(41, 60, 0.72, -26) + cacahuete(59, 60, 0.72, 26) + rect(16, 10, 68, 19, 6, CORAIL2) + rect(16, 9, 68, 14, 6, CORAIL) + [26, 36, 46, 56, 66, 75].map((x) => rect(x, 12, 2.4, 9, 1, CORAIL2)).join('');
const cube = (x, y, l, h, p, face, cote, dessus) => forme(`M${x} ${y}L${x + l} ${y}V${y + h}H${x}Z`, face) + forme(`M${x + l} ${y}L${x + l + p} ${y - p * 0.62}V${y + h - p * 0.62}L${x + l} ${y + h}Z`, cote) + forme(`M${x} ${y}L${x + p} ${y - p * 0.62}H${x + l + p}L${x + l} ${y}Z`, dessus);
const tofu = () => sol(42) + forme('M4 78H78L96 66H22Z', '#A9703F') + rect(4, 78, 74, 7, 2, '#8A5628') + forme('M78 78L96 66V73L78 85Z', '#74451D') + cube(14, 42, 36, 32, 20, '#F7EBCF', '#DCC79C', '#FFFAEC') + [[21, 51], [39, 63], [30, 57], [44, 49]].map(([x, y]) => rond(x, y, 1.5, '#DCC79C')).join('') + cube(56, 59, 16, 15, 9, '#F7EBCF', '#DCC79C', '#FFFAEC') + en(38, 33, 0.8, trait('M-10 0L10 -6M-4 5L14 -1', VERT, 4) + trait('M-10 0L-6 -1.200M-4 5L0 3.8', '#D7F5C2', 4));
const feta = () => sol(42) + forme('M8 60L62 40L92 54V78L38 90L8 78Z', '#CDD5EE') + forme('M8 60L38 70V90L8 78Z', '#E6EAF8') + forme('M38 70L92 54V78L38 90Z', '#D3DAF1') + forme('M8 60L62 40L92 54L38 70Z', BLANC) + [[18, 72, 3], [28, 77, 2.2], [50, 76, 3.2], [66, 73, 2.2], [79, 66, 3], [60, 82, 2]].map(([x, y, r]) => oeuf(x, y, r, r * 0.8, '#A9B4DA')).join('')
  + rond(41, 45, 13, '#3A2350') + rond(39, 43, 10.5, '#5B3A7A') + rond(41, 41, 4, CORAIL) + rond(61, 38, 10.5, '#4C7A22') + rond(59.5, 36.5, 8.5, '#7FAE3B') + rond(61, 34.5, 3.2, CORAIL) + feuille(26, 48, 0.44, -62) + rect(80, 84, 8, 6, 2, '#E6EAF8') + rect(72, 88, 5, 4, 1.5, BLANC);

// --- Légumes et fruits ---
const avocat = () => { const c = 'M50 6C62 6 67 20 72 34C78 48 82 54 82 64C82 80 68 92 50 92S18 80 18 64C18 54 22 48 28 34C33 20 38 6 50 6Z'; return sol(30, 91) + tourne(16, forme(c, '#2E5A2B') + en(50, 51, 0.9, groupe(forme(c, '#7FBF4A'), 'translate(-50 -51)')) + en(50, 52, 0.76, groupe(forme(c, '#E6EE9C'), 'translate(-50 -51)')) + rond(50, 64, 16, '#6E3F1F') + rond(48, 62, 13, '#94592F') + oeuf(43, 57, 4, 5, '#BE8250'), 50, 50); };
const brocolis = () => { const t = [[24, 40, 15], [76, 40, 15], [38, 26, 16], [62, 26, 16], [50, 40, 18], [34, 48, 12], [66, 48, 12]]; return sol(26) + forme('M40 50H60L63 84Q63 90 57 90H43Q37 90 37 84Z', '#9BD46B') + forme('M53 50H60L63 84Q63 90 57 90H52Z', '#74B647') + trait('M42 62L26 48M58 62L74 48', '#9BD46B', 9) + t.map(([x, y, r]) => rond(x, y + 2, r, '#23702F')).join('') + t.map(([x, y, r]) => rond(x, y - 1, r * 0.9, '#3A9A3F')).join('') + t.flatMap(([x, y, r]) => [[-0.4, -0.3], [0.25, -0.5], [0.1, 0.1]].map(([a, b]) => rond(x + a * r, y + b * r, 2.3, '#6CC95A'))).join(''); };
const epinard = (x, y, k, rot, c, c2) => en(x, y, k, trait('M0 36C1 24 0 14 0 4', '#A9D67C', 5) + forme('M0 14C-9 18 -20 12 -19 -2C-18 -18 -10 -30 0 -40C10 -30 18 -18 19 -2C20 12 9 18 0 14Z', c) + forme('M0 14C9 18 20 12 19 -2C18 -18 10 -30 0 -40Z', c2) + trait('M0 14V-28M0 4L-11 -5M0 4L11 -5M0 -9L-9 -17M0 -9L9 -17', '#8CCB6A', 1.9), rot);
const epinards = () => sol(28) + epinard(30, 48, 0.92, -36, '#2F7D3A', '#1F6130') + epinard(70, 48, 0.92, 36, '#2F7D3A', '#1F6130') + epinard(50, 44, 1.06, 0, '#3A9147', '#28733A') + forme('M38 74H62L66 92H34Z', '#A9D67C') + forme('M53 74H62L66 92H54Z', '#86BC58') + trait('M43 80V91M50 80V91M57 80V91', '#6C9F42', 1.8) + rect(35, 70, 30, 9, 4, CORAIL) + rect(35, 75, 30, 4, 2, CORAIL2);
const courgettes = () => sol(42) + tourne(-32, rect(2, 34, 78, 24, 12, '#246B2C') + rect(2, 34, 78, 18, 9, '#3E9440') + trait('M12 40H70M10 48H66', '#7CC76A', 2.2, { strokeDasharray: '9 5' }) + forme('M76 38H88Q92 38 92 42V50Q92 54 88 54H76Z', '#A9C45C') + rect(88, 37, 6, 18, 2, '#7F9A3A'), 48, 46)
  + [[56, 76, 14], [80, 70, 14]].map(([x, y, r]) => oeuf(x, y + 2.5, r, r * 0.88, '#246B2C') + oeuf(x, y, r, r * 0.88, '#3E9440') + oeuf(x, y, r * 0.84, r * 0.72, '#EAF3BE') + [0, 60, 120, 180, 240, 300].map((a) => tourne(a, oeuf(x, y - r * 0.38, 1.2, 2.5, '#C2CF7E'), x, y)).join('')).join('');
const poivrons = () => { const c = 'M50 28C58 18 80 20 84 38C88 56 78 88 64 90C58 91 55 86 50 86S42 91 36 90C22 88 12 56 16 38C20 20 42 18 50 28Z'; return sol(30) + forme(c, '#C92A22') + decoupe(forme(c, '#C92A22'), oeuf(30, 52, 19, 40, '#F0443A') + oeuf(53, 56, 13, 38, '#F0443A') + oeuf(24, 44, 4.5, 12, '#FF9A90')) + trait('M50 30C46 46 46 66 49 84', '#A81D17', 2.6) + forme('M32 27C38 20 62 20 68 27C62 33 56 30 50 34C44 30 38 33 32 27Z', VERT2) + trait('M50 26C49 18 51 12 57 8', VERT2, 8) + trait('M49 25C48 17 50 12 55 9', VERT, 4); };
const carotte = 'M-15 -26C-15 -36 15 -36 15 -26C15 -6 6 22 0 38C-6 22 -15 -6 -15 -26Z';
const uneCarotte = (x, y, k, rot) => en(x, y, k, trait('M0 -32C-3 -44 -12 -50 -17 -52M0 -32C0 -46 0 -52 0 -58M0 -32C3 -44 12 -50 17 -52', VERT2, 6.5) + trait('M0 -32C-3 -44 -11 -49 -16 -51M0 -32C0 -46 0 -51 0 -56M0 -32C3 -44 11 -49 16 -51', VERT, 3.5) + forme(carotte, '#E56A12') + decoupe(forme(carotte, '#FF8A2B'), oeuf(-5, -6, 11, 42, '#FF8F35')) + trait('M-12 -18H-3M12 -8H4M-8 2H-1M6 12H1', '#C95608', 2.3), rot);
const carottes = () => sol(32) + uneCarotte(66, 56, 0.86, 22) + uneCarotte(38, 58, 0.94, -14);
const banane = () => sol(34, 88) + forme('M24 10L33 8C34 34 50 56 90 60C94 62 94 68 90 70C46 80 14 50 24 10Z', '#E0A100') + forme('M24 10L33 8C34 34 50 56 90 60C70 64 34 56 27 20Z', '#FFE07A') + forme('M23 13C10 46 30 86 80 80C86 79 88 74 84 71C46 72 26 48 27 16Z', '#F2B500') + forme('M23 13C14 40 30 72 74 75C80 75 84 73 84 71C46 72 26 48 27 16Z', JAUNE) + rect(21, 5, 13, 9, 3, '#7A5A22') + forme('M88 60C95 60 96 70 89 70Z', '#5B4218') + forme('M79 71C87 69 88 79 80 80Z', '#5B4218');

// --- Sans ---
const lait = () => sol(24) + forme('M38 12H62V28C62 36 74 42 74 54V82Q74 90 66 90H34Q26 90 26 82V54C26 42 38 36 38 28Z', '#C9D6F5') + forme('M26 58C40 52 58 64 74 56V82Q74 90 66 90H34Q26 90 26 82Z', BLANC) + forme('M62 60C67 60 71 58 74 56V82Q74 90 66 90H60Q64 74 62 60Z', '#E3E8F8') + rect(34, 6, 32, 12, 4, BLEU2) + rect(34, 5, 32, 9, 4, BLEU) + rect(33, 46, 4, 32, 2, BLANC, { opacity: 0.8 });
const ble = () => sol(20) + en(50, 50, 1, trait('M0 42V-20', '#C68A1C', 4.5) + [-14, 0, 14].map((y) => [-1, 1].map((s) => forme(`M0 ${y + 8}C${s * 4} ${y - 4} ${s * 12} ${y - 10} ${s * 19} ${y - 13}C${s * 20} ${y - 2} ${s * 12} ${y + 8} 0 ${y + 8}Z`, s < 0 ? JAUNE : '#E5A416')).join('')).join('') + forme('M0 -14C-9 -22 -8 -34 0 -44C8 -34 9 -22 0 -14Z', JAUNE) + forme('M0 -14C8 -22 9 -34 0 -44Z', '#E5A416') + trait('M0 26C-10 24 -16 18 -18 12', '#C68A1C', 4), 8);
const coque = () => sol(40) + en(33, 56, 1, forme('M0 -28C18 -28 26 -12 24 4C22 20 10 30 0 32C-10 30 -22 20 -24 4C-26 -12 -18 -28 0 -28Z', '#8F5426') + forme('M-2 -26C12 -26 18 -10 16 4C14 18 6 28 -1 30C-12 27 -21 18 -22 4C-24 -12 -16 -26 -2 -26Z', '#B97439') + forme('M-24 -4C-22 -22 -12 -29 0 -29S22 -22 24 -4C10 -12 -10 -12 -24 -4Z', '#E2BE8A') + trait('M-8 2V18M2 0V22M10 2V14', '#8F5426', 2)) + en(70, 58, 1, forme('M4 -34C20 -20 24 8 6 30C-14 30 -24 4 4 -34Z', '#A4632A') + forme('M3 -31C12 -16 13 10 4 28C-13 26 -20 4 3 -31Z', '#D08C48') + trait('M1 -18C-6 -4 -7 8 -3 20M7 -14C9 0 8 12 5 22', '#96571F', 2), 14);
const poisson = () => sol(36, 80) + en(48, 48, 1.36, poissonDe('#5FA8FF', '#2F7BE0') + forme('M-6 -14C0 -24 10 -22 12 -12Z', '#2F7BE0'));

/** Les noms de fichiers. La correspondance avec les mots de l'app est dans src/constants/icones.ts. */
const ICONES = {
  salle, maison, halteres, kettlebell, barre, banc, traction, elastiques, corde, rameur, omnivore, vegetarien,
  poulet, 'boeuf-hache': boeufHache, saumon, oeufs, riz, pates, 'patate-douce': patateDouce, avocat, skyr, 'beurre-cacahuete': beurreCacahuete,
  brocolis, epinards, courgettes, poivrons, carottes, thon, tofu, lentilles, 'pois-chiches': poisChiches, banane, feta, lait, ble, coque, poisson,
  ...require('./icones-profil.cjs'),
};
const dessinerIcones = () => Promise.all(Object.entries(ICONES).map(([nom, dessin]) => enregistrer(`icone-${nom}`, 100, 100, 240, dessin())));
module.exports = { dessinerIcones, ICONES };
