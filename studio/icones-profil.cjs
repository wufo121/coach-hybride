// Les icônes de l'inscription : zones du corps, sexe, mesures, courses, objectifs. Même cadre que icones.cjs : 100 × 100, le sol à 90.
const { oeuf, rond, rect, forme, trait, groupe, en, ombre, texte, decoupe } = require('./crayon.cjs');

const BLEU = '#3F55FF', BLEU2 = '#2A38D8', NUIT = '#2B2A63', NUIT2 = '#1C1B49', BLANC = '#FFFFFF', JAUNE = '#FFC928', JAUNE2 = '#E5A416', CORAIL = '#FF6B4A', CORAIL2 = '#DE4A2C', MENTHE = '#4FDDB4', MENTHE2 = '#2BB790';
const ACIER = '#AEB4D6', ACIER2 = '#7E85B0', ACIER3 = '#DDE1F4', PEAU = '#EDB07C', PEAU2 = '#D18E59', VERT = '#4CB944', VERT2 = '#2F8F35';
const sol = (l = 32, y = 90) => ombre(50, y, l, 5, 0.16);
const tourne = (angle, dedans, x = 50, y = 50) => groupe(dedans, `rotate(${angle} ${x} ${y})`);
const plat = { strokeLinecap: 'butt' };

// --- Zones du corps : le membre lui-même, cadré de près. Ni point ni halo : la forme suffit. ---
const PEAU3 = '#F9D2AB', PLI = '#B9743F';
/** Un membre : son contour, puis l'ombre et le reflet qui ne dépassent pas. */
const membre = (d, dedans) => forme(d, PEAU) + decoupe(forme(d, PEAU), dedans);

const genou = () => membre('M2 17C24 11 48 9 64 13C80 16 92 25 92 38C92 47 86 53 84 62C81 75 79 86 78 99H45C41 88 36 78 39 67C40 62 43 59 45 56C31 62 16 65 2 65Z',
  forme('M2 52C18 53 34 50 48 44C54 50 52 58 50 66C49 80 53 90 57 99H36L30 66L2 70Z', PEAU2)
  + forme('M34 14C48 12 60 13 68 17C76 20 80 24 82 28C74 24 60 20 34 21Z', PEAU3)
  + trait('M67 25C78 25 84 33 82 42C81 48 77 52 72 53', PLI, 3) + trait('M64 33C61 39 62 46 66 50', PLI, 2.6) + trait('M45 56C49 54 52 51 54 47', PLI, 2.8) + trait('M79 62C77 74 75 84 74 92', PEAU3, 3.5))
  + forme('M0 13C12 9 24 8 34 9C40 26 39 48 32 66C20 69 8 69 0 68Z', NUIT) + forme('M28 8.500L34 9C40 26 39 48 32 66L26 67C33 48 34 26 28 8.500Z', BLEU);

const PIED = 'M25 2H57C56 18 56 32 58 43C60 53 70 59 80 64C89 68 97 72 97 80C97 87 91 90 84 90H70C62 90 58 84 50 84C42 84 38 90 28 90H22C12 90 9 82 12 73C15 65 22 60 24 50C27 36 26 18 25 2Z';
const cheville = () => sol(44, 91) + membre(PIED,
  forme('M20 0H35C36 18 36 38 32 52C29 62 23 68 24 76C26 84 40 80 50 80C60 80 64 86 72 86H100V94H4V60Z', PEAU2)
  + forme('M52 2H57C56 18 56 32 58 43C60 53 70 59 80 64L76 66C64 61 54 55 52 44C50 32 51 18 52 2Z', PEAU3)
  + oeuf(42, 51, 7, 8, PEAU3) + trait('M35 51C35 58 40 61 46 59.5', PLI, 2.8) + trait('M22 44C24 52 21 58 18 63', PLI, 2.2)
  + trait('M88 74C85 76 84 79 85 82M80 72C77 74 76 78 77 81', PLI, 2.4) + forme('M91 73C95 74 97 77 96 80C93 80 90 77 91 73Z', '#FFE9D6'));

const mollet = () => sol(22, 95) + membre('M28 0H70C72 12 80 24 79 42C78 58 68 66 65 80L64 100H36L35 80C32 66 22 58 21 42C20 24 27 12 28 0Z',
  forme('M60 0H74L84 40C82 60 70 66 67 80V100H53C55 84 56 72 62 60C68 44 66 20 60 0Z', PEAU2) + forme('M29 22C24 34 25 48 31 56C34 46 34 34 36 22C35 16 31 16 29 22Z', PEAU3)
  + trait('M34 6C42 11 57 11 65 6', PLI, 2.6) + trait('M51 22C50 34 51 44 48 55', PLI, 2.8) + trait('M29 60C35 65 43 63 48 55C53 60 61 61 68 55', PLI, 2.8))
  + rect(33, 76, 34, 19, 5, BLANC) + forme('M55 76H62Q67 76 67 81V90Q67 95 62 95H54Z', ACIER3) + rect(33, 80, 34, 5, 0, BLEU);

const dos = () => forme('M22 35C10 36 5 48 5 62C5 74 6 86 8 98H22C22 84 24 72 28 60Z', PEAU2) + forme('M78 35C90 36 95 48 95 62C95 74 94 86 92 98H78C78 84 76 72 72 60Z', PEAU2)
  + membre('M41 8V21C38 30 26 30 17 37C14 50 23 60 26 72C28 80 26 90 25 98H75C74 90 72 80 74 72C77 60 86 50 83 37C74 30 62 30 59 21V8Z',
    forme('M41 12H59V21C54 27 46 27 41 21Z', PEAU2) + forme('M68 30L86 36C86 50 77 60 74 72C72 80 74 90 75 98H63C62 84 64 72 68 62C73 50 73 38 68 30Z', PEAU2) + forme('M22 38C27 35 33 34 38 33C34 37 28 40 25 46C22 45 21 41 22 38Z', PEAU3)
    + trait('M50 33C49 50 51 64 50 84', PLI, 2.8) + trait('M35 42C29 47 30 57 40 62M65 42C71 47 70 57 60 62', PLI, 2.8) + trait('M43 78L45 81M57 78L55 81', PLI, 2.6))
  + forme('M36 0H64V6C64 15 58 19 50 19S36 15 36 6Z', '#5A3524') + forme('M24 88H76L77 100H23Z', NUIT) + rect(23, 87, 54, 4.5, 1, BLEU);

const epaule = () => membre('M10 0H40C40 13 45 20 57 23C78 27 92 38 94 57C95 71 90 84 89 100H4V30C10 24 11 12 10 0Z',
    forme('M10 0H26C27 14 24 26 14 34H4Z', PEAU2) + forme('M58 66C64 78 65 88 65 100H74C74 88 72 74 64 62Z', PEAU2) + forme('M94 52C96 70 90 84 89 100H81C82 84 87 70 84 50Z', PEAU2)
    + forme('M58 29C70 31 80 37 84 46C76 41 66 38 57 38Z', PEAU3) + trait('M88 62C84 72 77 77 68 78', PLI, 2.8))
  + forme('M4 36C12 41 26 40 33 34L36 17C40 21 46 24 54 25C50 42 52 58 64 70C65 80 65 90 65 100H4Z', NUIT) + trait('M54 25C50 42 52 58 64 70', BLEU, 5) + trait('M4 36C12 41 26 40 33 34L36 17', BLEU, 5);

const hanche = () => membre('M27 0H73C70 14 74 26 82 38C90 52 89 74 86 100H54L50 80L46 100H14C11 74 10 52 18 38C26 26 30 14 27 0Z',
    forme('M64 0H76L92 50L86 100H74C78 74 80 52 72 38C64 26 64 12 64 0Z', PEAU2) + forme('M22 36C26 28 31 22 32 14L36 16C35 26 30 32 27 40Z', PEAU3) + oeuf(50, 20, 2.2, 3.2, PLI) + trait('M31 30C35 34 38 37 40 42M69 30C65 34 62 37 60 42', PLI, 2.6))
  + forme('M20 36C38 46 62 46 80 36C88 48 90 62 89 80C78 84 66 83 56 79L50 66L44 79C34 83 22 84 11 80C10 62 12 48 20 36Z', NUIT) + trait('M20 38C38 48 62 48 80 38', BLEU, 6) + trait('M50 48V66', NUIT2, 2.5);

// --- Sexe ---
const buste = (tissu, tissu2, avant, arriere = '') => sol(34) + arriere + forme('M14 90C14 70 30 64 50 64S86 70 86 90Z', tissu) + forme('M62 65C78 68 86 76 86 90H66C68 80 66 72 62 65Z', tissu2) + rect(42, 52, 16, 20, 7, PEAU2) + rond(27, 41, 5, PEAU2) + rond(73, 41, 5, PEAU2) + oeuf(50, 38, 22, 25, PEAU) + rond(42, 41, 2.7, NUIT) + rond(58, 41, 2.7, NUIT) + trait('M43 51C47 55 53 55 57 51', NUIT, 2.5) + avant;
const homme = () => buste(BLEU, BLEU2, forme('M27 36C24 14 36 7 52 8C70 8 78 18 73 36C70 30 68 27 64 25C54 28 42 27 34 24C30 28 29 31 27 36Z', '#5A3524'));
const femme = () => buste(MENTHE, MENTHE2, forme('M27 40C24 16 36 8 50 8S76 16 73 40C70 30 64 24 56 20C48 27 34 28 27 40Z', '#94592F'), forme('M50 6C76 6 80 26 79 44C78 58 84 64 82 74C70 80 30 80 18 74C16 64 22 58 21 44C20 26 24 6 50 6Z', '#744220'));

// --- Mesures ---
const age = () => sol(38) + rect(14, 56, 72, 32, 7, CORAIL2) + rect(14, 54, 72, 30, 7, CORAIL) + forme('M14 60C14 50 18 48 24 48H76C82 48 86 50 86 60C82 70 76 70 72 62C68 72 60 72 56 62C52 72 44 72 40 62C36 72 28 72 26 62C22 70 16 68 14 60Z', '#FFF3DC') + [30, 50, 70].map((x, i) => rect(x - 3.5, 26, 7, 23, 2, [BLEU, JAUNE, MENTHE][i]) + forme(`M${x} 8C${x + 7} 16 ${x + 6} 24 ${x} 24S${x - 7} 16 ${x} 8Z`, '#FF9A3D') + forme(`M${x} 14C${x + 3} 18 ${x + 3} 22 ${x} 22S${x - 3} 18 ${x} 14Z`, '#FFE07A')).join('');
const poids = () => sol(40) + rect(10, 20, 80, 70, 15, BLEU2) + rect(10, 16, 80, 70, 15, BLEU) + forme('M26 50C26 34 36 26 50 26S74 34 74 50Z', BLANC) + trait('M34 44L37 46M41 35L43 38M50 32V36M59 35L57 38M66 44L63 46', ACIER2, 2.5) + trait('M50 49L60 37', CORAIL, 4) + rond(50, 49, 4, NUIT) + rect(24, 60, 20, 16, 5, BLEU2) + rect(56, 60, 20, 16, 5, BLEU2);
const taille = () => sol(38) + rect(12, 8, 22, 82, 5, JAUNE2) + rect(12, 8, 18, 82, 5, JAUNE) + [16, 26, 36, 46, 56, 66, 76].map((y, i) => rect(12, y, i % 2 ? 8 : 13, 3, 1, NUIT)).join('') + rect(30, 13, 52, 6, 3, ACIER2) + rond(62, 31, 11, PEAU) + forme('M51 30C50 18 74 18 73 30C68 26 56 26 51 30Z', '#5A3524') + trait('M48 51L46 66M76 51L78 66', PEAU, 7) + rect(49, 44, 26, 26, 8, BLEU) + trait('M56 68V86M68 68V86', NUIT, 9);
const date = () => sol(38) + rect(12, 18, 76, 72, 11, ACIER) + rect(12, 16, 76, 70, 11, BLANC) + forme('M12 40V27Q12 16 23 16H77Q88 16 88 27V40Z', BLEU) + [32, 68].map((x) => rect(x - 4, 8, 8, 18, 4, NUIT)).join('') + [[28, 52], [43, 52], [58, 52], [73, 52], [28, 64], [43, 64], [73, 64], [28, 76], [43, 76], [58, 76]].map(([x, y]) => rect(x - 4, y - 4, 8, 8, 2, ACIER3)).join('') + rond(58, 64, 9, CORAIL) + trait('M54 64L57 67L62.5 61', BLANC, 2.8);
const distance = () => sol(40) + trait('M20 84C48 88 78 82 70 68C62 56 28 64 34 48C37 41 52 40 62 38', ACIER2, 13) + trait('M20 84C48 88 78 82 70 68C62 56 28 64 34 48C37 41 52 40 62 38', BLANC, 2.5, { strokeDasharray: '6 6' }) + forme('M66 42C56 28 52 24 52 18A14 14 0 0 1 80 18C80 24 76 28 66 42Z', BLEU) + rond(66, 18, 5.5, BLANC) + rond(18, 83, 7, CORAIL) + rond(18, 83, 2.8, BLANC);
const cible = () => sol(34) + trait('M34 78L26 90M66 78L74 90', NUIT, 6) + rond(48, 48, 38, BLEU2) + rond(48, 46, 38, BLEU) + rond(48, 46, 28, BLANC) + rond(48, 46, 18, BLEU) + rond(48, 46, 8, BLANC) + trait('M48 46L82 14', NUIT, 4) + forme('M76 20L78 8L90 2L89 12L98 13L88 22Z', JAUNE);

// --- Courses ---
const ruban = (c, c2) => forme('M22 4H42L58 44H42Z', c) + forme('M78 4H58L42 44H58Z', c2);
const medaille = (n, c, c2, fond, bord, plus = '') => ruban(c, c2) + plus + rond(50, 63, 30, bord) + rond(50, 61, 30, fond) + rond(50, 61, 24.5, 'none', { stroke: bord, strokeWidth: 2.5 }) + texte(n, 49.5, 75, 39, NUIT);
const cinq = () => medaille('5', '#C9A6FF', '#A88BFF', '#E9ECFA', ACIER2);
const dix = () => medaille('10', MENTHE, MENTHE2, '#E9ECFA', ACIER2);
const semi = () => medaille('21', BLEU, BLEU2, '#F0B58A', '#B8713F');
const laurier = [-1, 1].map((s) => [[30, 86, 60], [36, 74, 30], [37, 60, 0], [33, 47, -25]].map(([dx, y, a]) => tourne(s * a, oeuf(50 + s * dx, y, 4.5, 8, s < 0 ? VERT : VERT2), 50 + s * dx, y)).join('')).join('');
const marathon = () => medaille('42', CORAIL, CORAIL2, JAUNE, '#C98A10', laurier);
const sapin = (x, y, k) => en(x, y, k, rect(-3, 10, 6, 10, 1, '#8A5628') + forme('M0 -24L14 -2H-14Z', VERT) + forme('M0 -12L18 12H-18Z', VERT) + forme('M0 -24L14 -2H4L18 12H0Z', VERT2));
// Trail : la chaussure à crampons sur le sentier, sans relief. Ultra : la montagne, de nuit.
const trail = () => sapin(20, 40, 1.3) + sapin(83, 42, 1.05) + forme('M1 91V80C20 72 40 82 58 77C74 73 88 74 99 80V91Q99 94 96 94H4Q1 94 1 91Z', '#C98A58') + forme('M1 82V78C20 70 40 79 58 74C74 70 88 71 99 77V81C88 76 74 76 58 80C40 84 20 76 1 82Z', '#8FDB6B') + [[24, 88], [52, 87], [78, 86]].map(([x, y]) => oeuf(x, y, 4, 2, '#A96C3E')).join('')
  + tourne(-7, Array.from({ length: 8 }, (_, i) => forme(`M${16 + i * 9} 70h7l-1 8h-5Z`, NUIT2)).join('') + forme('M12 38C18 42 28 42 34 34L40 32C46 44 60 50 76 53C86 55 91 60 90 68H12C9 58 9 47 12 38Z', CORAIL) + forme('M12 38C18 42 24 42 28 40C26 50 28 60 32 68H12C9 58 9 47 12 38Z', CORAIL2) + forme('M70 52C84 54 91 59 90 68H74C76 62 75 56 70 52Z', NUIT) + rect(10, 65, 82, 8, 4, BLANC) + trait('M42 40L50 35M49 46L57 40M57 50L65 45', BLANC, 3.8) + trait('M14 37L10 30', CORAIL2, 5) + trait('M34 56C44 60 54 61 64 60', JAUNE, 4), 50, 60);
const ultra = () => { const c = rect(3, 3, 94, 94, 24, NUIT2); return c + decoupe(c, rond(77, 22, 10, '#FFF3C4') + [[16, 18], [30, 11], [54, 12], [93, 40], [10, 38]].map(([x, y]) => rond(x, y, 1.9, BLANC)).join('')
  + forme('M40 100L74 38L108 100Z', '#5563AE') + forme('M74 38L87 62L80 58L75 64L69 58L62 60Z', '#DDE4FF')
  + forme('M-14 100L38 20L90 100Z', '#7C8BD8') + forme('M38 20L90 100H50C58 76 46 50 38 20Z', '#5F6FC2') + forme('M38 20L55 46L48 44L43 52L36 44L29 50L21 46Z', BLANC) + forme('M38 20L55 46L48 44L43 52C43 40 41 30 38 20Z', '#D3DBFF')
  + trait('M20 100C30 92 60 92 58 83C56 76 32 78 33 70C34 64 48 65 46 58', JAUNE, 5)); };
const hyrox = () => sol(46, 88) + trait('M4 48C14 50 18 58 26 66', CORAIL, 5) + trait('M10 78Q14 86 22 86H88Q94 86 95 80', NUIT, 7) + trait('M28 84V68H82V84', ACIER2, 6) + rect(22, 64, 66, 8, 3, NUIT) + trait('M30 64V22M80 64V22', ACIER2, 6) + trait('M30 24V16M80 24V16', JAUNE, 7) + rect(50, 20, 8, 46, 2, ACIER) + [[56, BLEU, BLEU2, 40], [46, JAUNE, JAUNE2, 40], [36, BLEU, BLEU2, 34], [27, CORAIL, CORAIL2, 28]].map(([y, c, c2, l]) => rect(54 - l / 2, y, l, 9, 3.5, c2) + rect(54 - l / 2, y, l, 5.5, 2.5, c)).join('');
const sansCourse = () => sol(36) + rect(12, 20, 76, 66, 8, ACIER) + rect(12, 17, 76, 66, 8, BLANC) + forme('M12 33V25Q12 17 20 17H80Q88 17 88 25V33Z', ACIER2) + [[20, 25], [80, 25], [20, 75], [80, 75]].map(([x, y]) => rond(x, y, 2.6, NUIT)).join('') + rond(50, 57, 18, 'none', { stroke: NUIT, strokeWidth: 6 }) + trait('M37.5 69.500L62.5 44.5', NUIT, 6);

// --- En parallèle ---
const BRAS = 'M98 50C90 49 84 47 77 43C66 37 52 41 46 53C42 48 42 40 43 32H19C18 42 13 52 10 64C7 77 13 89 27 92C48 97 74 96 98 91Z';
const muscle = () => sol(38, 95) + membre(BRAS, forme('M4 70C10 84 30 84 50 83C70 83 86 80 100 76V100H4Z', PEAU2) + forme('M52 52C58 43 68 41 76 46C68 47 60 50 55 57Z', PEAU3) + forme('M22 36H28C28 48 22 56 19 66C15 60 20 46 22 36Z', PEAU3) + trait('M46 53C48 58 50 61 54 63', PLI, 3) + trait('M80 55C82 61 80 67 75 70', PLI, 2.8) + trait('M34 40C34 48 32 54 29 60', PLI, 2.4))
  + rect(17, 28, 28, 8, 3, BLEU) + rect(12, 5, 37, 26, 11, PEAU2) + rect(12, 4, 37, 24, 10, PEAU) + trait('M21 6V15M30 5V15M39 6V15', PLI, 2.6) + trait('M16 19C24 16 32 17 38 20C42 22 41 26 36 26H30', PLI, 2.8) + forme('M86 46C92 48 96 49 100 49V93C95 94 90 94.5 85 95C89 80 89 62 86 46Z', BLEU) + trait('M60 28L62 18M72 30L79 21M82 36L92 31', JAUNE, 5);
const main = (x) => en(x, 0, 0.86, rect(-8, -4, 16, 44, 5, PEAU) + rect(3, -4, 5, 44, 2, PEAU2) + rect(-9, 16, 18, 9, 3, BLANC) + rect(-11, 35, 22, 20, 7, PEAU2) + rect(-11, 35, 22, 17, 7, PEAU) + trait('M-4 38V47M1.5 38V47M7 39V46', PLI, 2.2));
/** La barre plie : très chargée, à peine décollée du sol. */
const force = () => sol(44, 93) + en(5.5, 5, 0.89, trait('M1 60C20 46 34 41 50 41S80 46 99 60', ACIER2, 7) + trait('M1 58.5C20 44.5 34 39.5 50 39.5S80 44.5 99 58.5', ACIER, 3)
  + [0, 1].map((m) => groupe(tourne(-14, [[4, 48, CORAIL, CORAIL2], [13, 68, BLEU, BLEU2], [21, 50, JAUNE, JAUNE2]].map(([x, h, c, c2]) => rect(x - 4, 55 - h / 2, 8.5, h, 3.5, c2) + rect(x - 4, 55 - h / 2, 5, h, 2.5, c)).join(''), 13, 55), m ? 'translate(100 0) scale(-1 1)' : 'translate(0 0)')).join('') + main(41) + main(59));
const balance = () => sol(42, 92) + rect(6, 14, 82, 77, 16, MENTHE2) + rect(6, 10, 82, 77, 16, MENTHE) + forme('M19 50C19 29 31 19 47 19S75 29 75 50Q75 54 71 54H23Q19 54 19 50Z', BLANC) + trait('M27 44L32 46M32 32L36 36M47 26V32M62 32L58 36M67 44L62 46', ACIER2, 3) + trait('M47 50L34 37', CORAIL, 5) + rond(47, 50, 5, NUIT) + rect(18, 62, 20, 16, 5, MENTHE2)
  + rond(72, 72, 25, BLANC) + rond(72, 72, 21.5, BLEU) + trait('M72 60V82M62.5 73.500L72 83L81.5 73.5', BLANC, 6);
const chaussure = (x, y, a) => en(x, y, 1, forme('M-6 -6H4C6 0 13 1 14 6H-7Z', CORAIL) + rect(-8, 4, 23, 4.5, 2, BLANC), a);
const coureur = () => sol(34, 95) + trait('M2 40H20M6 54H22M0 68H14', JAUNE, 4.5) + trait('M55 34L38 40L31 55', PEAU2, 9) + trait('M49 60L41 77L21 75', PEAU2, 11) + chaussure(17, 73, 78)
  + trait('M50 60L70 65L66 84', PEAU, 11.5) + chaussure(66, 87, 0) + trait('M58 34L49 57', BLEU, 20) + forme('M39 53L60 58C66 58 69 61 68 67C60 72 52 70 48 66C43 70 38 68 36 63Z', NUIT) + trait('M61 35L73 47L87 38', PEAU, 9) + rond(88, 37, 5, PEAU)
  + rect(60, 20, 9, 12, 4, PEAU2) + rond(67, 14, 12, PEAU) + forme('M55 16C52 2 68 -2 78 7C72 9 64 9 60 18Z', '#5A3524') + trait('M56 12L78 11', BLANC, 4) + rond(73, 16, 1.7, NUIT);

module.exports = {
  genou, dos, epaule, cheville, hanche, mollet, homme, femme, age, poids, taille, date, distance, cible,
  'medaille-5': cinq, 'medaille-10': dix, 'medaille-21': semi, 'medaille-42': marathon, trail, ultra, hyrox, 'sans-course': sansCourse,
  muscle, force, balance, forme: coureur,
};
