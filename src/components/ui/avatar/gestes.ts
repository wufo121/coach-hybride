import type { Geste } from '@/core';

import type { Pose } from './dessin';
import { FOULEE } from './poses';

// Les exercices de l'avatar, image par image. Chaque position est décrite dans la scène, vue de côté ou de face :
// le sol est à y = 0, le haut est négatif, 100 = une unité. Le code en déduit les genoux, les coudes et la rotation du corps.

type Point = readonly [number, number];
type Pied = readonly [number, number, number]; // x, y de la semelle, rotation

type Position = {
  bassin: Point;
  /** L'angle du dos : 0 debout, 90 allongé la tête à droite, -90 allongé la tête à gauche. */
  dos: number;
  pieds: readonly [Pied, Pied];
  mains: readonly [Point, Point];
  tete?: Point;
};
type Style = { face?: boolean; coude?: 1 | -1; genou?: 1 | -1; effort?: boolean; brasDevant?: boolean };

/** Un objet dessiné avec l'avatar. `devant` : par-dessus lui. */
export type Objet = { forme: 'disque' | 'haltere' | 'kettlebell' | 'balle' | 'barre' | 'traineau' | 'banc' | 'portique' | 'rail'; en: Point; devant?: boolean } | { forme: 'corde'; de: Point; a: Point; devant?: boolean };
/** Une image : la pose, puis où et comment la poser dans la scène. */
export type Image = { pose: Pose; rot: number; dx: number; dy: number; objets: Objet[] };
export type Animation = { images: Image[]; /** L'ordre des images, en boucle. */ suite: number[]; parSeconde: number };

const RAD = Math.PI / 180;
const tourner = ([x, y]: Point, degres: number): Point => {
  const [c, s] = [Math.cos(degres * RAD), Math.sin(degres * RAD)];
  return [x * c - y * s, x * s + y * c];
};
/** Le milieu d'un membre plié en deux segments, du côté `sens`. */
function pli(a: Point, b: Point, la: number, lb: number, sens: number): Point {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const q = Math.hypot(dx, dy) || 1;
  const d = Math.min(q, la + lb - 0.1);
  const k = (la * la - lb * lb + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, la * la - k * k));
  return [a[0] + (dx * k + sens * dy * h) / q, a[1] + (dy * k - sens * dx * h) / q];
}

const HANCHES = -106, EPAULES = -174;

/** Une position de la scène → une pose du dessin, tournée avec le dos. */
function image(p: Position, { face = false, coude = -1, genou = 1, effort = false, brasDevant = false }: Style = {}, objets: Objet[] = []): Image {
  // Dans le dessin, le corps est droit et le bassin est en (0, HANCHES) : on tourne tout de `dos`, puis on déplace.
  const base = tourner([0, HANCHES], p.dos);
  const [dx, dy] = [p.bassin[0] - base[0], p.bassin[1] - base[1]];
  const versDessin = ([x, y]: Point) => tourner([x - dx, y - dy], -p.dos);
  const versScene = (q: Point): Point => { const [x, y] = tourner(q, p.dos); return [x + dx, y + dy]; };
  const cote = (i: number) => (i ? 1 : -1);
  const membre = (i: 0 | 1) => {
    const [px, py, rot] = p.pieds[i];
    const c = tourner([face ? 0 : -8, -27], rot);
    const cheville: Point = [px + c[0], py + c[1]];
    const hanche = versScene([face ? cote(i) * 20 : i ? 5 : -3, HANCHES]);
    const epaule = versScene([face ? cote(i) * 38 : i ? -4 : 20, EPAULES + 6]);
    return {
      cheville: versDessin(cheville), genou: versDessin(pli(hanche, cheville, 44, 44, face ? cote(i) * genou * -1 : genou)),
      main: versDessin(p.mains[i]), coude: versDessin(pli(epaule, p.mains[i], 41, 40, face ? cote(i) * coude : coude)),
      pied: [...versDessin([px, py]), rot - p.dos] as unknown as Pied,
    };
  };
  const [a, b] = [membre(0), membre(1)];
  return {
    rot: p.dos, dx, dy, objets,
    pose: {
      profil: !face, brasDevant, hanches: HANCHES, epaules: EPAULES, tete: p.tete ? versDessin(p.tete) : [face ? 0 : 8, EPAULES - 74],
      pieds: [a.pied, b.pied], chevilles: [a.cheville, b.cheville], genoux: [a.genou, b.genou], coudes: [a.coude, b.coude], mains: [a.main, b.main],
      regard: effort ? 'effort' : 'ouvert', levres: effort ? 'effort' : 'normal',
    },
  };
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const point = (a: Point, b: Point, k: number): Point => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const pied = (a: Pied, b: Pied, k: number): Pied => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const melange = (a: Position, b: Position, k: number): Position => ({
  bassin: point(a.bassin, b.bassin, k), dos: mix(a.dos, b.dos, k), pieds: [pied(a.pieds[0], b.pieds[0], k), pied(a.pieds[1], b.pieds[1], k)],
  mains: [point(a.mains[0], b.mains[0], k), point(a.mains[1], b.mains[1], k)], tete: a.tete && b.tete ? point(a.tete, b.tete, k) : undefined,
});

const N = 6;
const ALLER_RETOUR = [0, 0, 1, 2, 3, 4, 5, 5, 5, 4, 3, 2, 1, 0];
/** Un mouvement qui va de `a` à `b` et revient. */
const vaEtVient = (a: Position, b: Position, style: Style, objets: (p: Position) => Objet[] = () => [], parSeconde = 10): Animation => ({
  images: Array.from({ length: N }, (_, i) => { const p = melange(a, b, i / (N - 1)); return image(p, { ...style, effort: i >= N / 2 }, objets(p)); }),
  suite: ALLER_RETOUR, parSeconde,
});
/** Un cycle de 8 images. */
const cycle = (f: (t: number) => Image, parSeconde = 9): Animation => ({ images: Array.from({ length: 8 }, (_, i) => f((2 * Math.PI * i) / 8)), suite: [0, 1, 2, 3, 4, 5, 6, 7], parSeconde });

const COTE_A_COTE: [Pied, Pied] = [[-6, 0, 0], [8, 0, 0]];
const DE_FACE: [Pied, Pied] = [[-46, 0, -6], [46, 0, 6]];
const deuxMains = (x: number, y: number, ecart = 12): [Point, Point] => [[x + ecart, y], [x, y]];
const symetrie = (x: number, y: number): [Point, Point] => [[-x, y], [x, y]];
const milieu = (p: Position): Point => [(p.mains[0][0] + p.mains[1][0]) / 2, (p.mains[0][1] + p.mains[1][1]) / 2];

const SQUAT_HAUT: Position = { bassin: [0, -108], dos: 0, pieds: DE_FACE, mains: symetrie(17, -142) };
const SQUAT_BAS: Position = { bassin: [0, -46], dos: 0, pieds: DE_FACE, mains: symetrie(17, -80) };
const PLANCHE: Position = { bassin: [-34, -60], dos: 80, pieds: [[-136, -36, 62], [-128, -34, 62]], mains: [[76, -10], [70, -9]] };

const pasDeMarche = (t: number, ph: number, amplitude: number, x = 0): Pied => {
  const [s, c] = [Math.sin(t + ph), Math.cos(t + ph)];
  return [x + amplitude * s, -Math.max(0, c) * 26, c > 0 ? 26 * c : 0];
};

export const GESTES: Record<Exclude<Geste, 'squat'>, Animation> = {
  course: { images: FOULEE.map((pose) => ({ pose, rot: 0, dx: 0, dy: 0, objets: [] })), suite: [0, 1, 2, 3, 4, 5, 6, 7], parSeconde: 13 },
  'squat-libre': vaEtVient(SQUAT_HAUT, SQUAT_BAS, { face: true, brasDevant: true, coude: -1 }),
  gobelet: vaEtVient(SQUAT_HAUT, SQUAT_BAS, { face: true, brasDevant: true, coude: -1 }, (p) => [{ forme: 'kettlebell', en: milieu(p), devant: true }]),
  lancer: (() => {
    const images = [
      ...[0, 0.35, 0.7, 1].map((k) => { const p = melange(SQUAT_HAUT, SQUAT_BAS, k); return image(p, { face: true, brasDevant: true, effort: k > 0.5 }, [{ forme: 'balle', en: milieu(p), devant: true }]); }),
      ...[0.5, 1].map((k) => image({ bassin: [0, -110], dos: 0, pieds: DE_FACE, mains: symetrie(mix(17, 70, k), mix(-142, -256, k)) }, { face: true, brasDevant: true, coude: 1 }, [{ forme: 'balle', en: [0, mix(-150, -338, k)], devant: true }])),
    ];
    return { images, suite: [0, 0, 1, 2, 3, 3, 2, 1, 0, 4, 5, 5, 5, 4], parSeconde: 10 };
  })(),
  militaire: vaEtVient(
    { bassin: [0, -108], dos: 0, pieds: DE_FACE, mains: symetrie(74, -196) }, { bassin: [0, -108], dos: 0, pieds: DE_FACE, mains: symetrie(66, -252) },
    { face: true, coude: 1 }, (p) => [{ forme: 'barre', en: milieu(p) }]),
  traction: vaEtVient(
    { bassin: [0, -112], dos: 0, pieds: [[-20, -4, 0], [20, -4, 0]], mains: symetrie(76, -246) }, { bassin: [0, -154], dos: 0, pieds: [[-20, -46, 0], [20, -46, 0]], mains: symetrie(76, -246) },
    { face: true, coude: 1 }, () => [{ forme: 'portique', en: [0, -246] }], 8),
  fente: vaEtVient(
    { bassin: [0, -102], dos: 0, pieds: [[-58, -20, 34], [52, 0, 0]], mains: [[22, -98], [-6, -98]] }, { bassin: [0, -62], dos: 0, pieds: [[-74, -32, 58], [52, 0, 0]], mains: [[22, -58], [-6, -58]] },
    {}, (p) => [{ forme: 'haltere', en: p.mains[0] }, { forme: 'haltere', en: p.mains[1], devant: true }]),
  souleve: vaEtVient(
    { bassin: [0, -108], dos: 4, pieds: COTE_A_COTE, mains: deuxMains(30, -100) }, { bassin: [-34, -100], dos: 64, pieds: COTE_A_COTE, mains: deuxMains(34, -52) },
    {}, (p) => [{ forme: 'disque', en: p.mains[1], devant: true }]),
  rowing: vaEtVient(
    { bassin: [-32, -96], dos: 48, pieds: COTE_A_COTE, mains: deuxMains(28, -66) }, { bassin: [-32, -96], dos: 44, pieds: COTE_A_COTE, mains: deuxMains(6, -112) },
    {}, (p) => [{ forme: 'haltere', en: p.mains[1], devant: true }]),
  planche: { images: [0, 1].map((k) => image({ ...PLANCHE, bassin: [-34, -60 - k * 3] }, { effort: true })), suite: [0, 0, 0, 1, 1, 1], parSeconde: 4 },
  pompes: vaEtVient(
    { bassin: [-34, -84], dos: 68, pieds: PLANCHE.pieds, mains: deuxMains(38, -8) }, { bassin: [-34, -54], dos: 82, pieds: PLANCHE.pieds, mains: deuxMains(38, -8) }, {}),
  lateral: {
    images: [0, 1].map((k) => image({ bassin: [-34, -62 - k * 4], dos: 76, pieds: [[-150, -52, 78], [-150, -30, 78]], mains: [[-30, -98 - k * 4], [62, -12]] }, { face: true, effort: true, coude: 1 })),
    suite: [0, 0, 0, 1, 1, 1], parSeconde: 4,
  },
  pont: vaEtVient(
    { bassin: [40, -36], dos: -90, pieds: [[118, 0, 0], [110, 0, 0]], mains: [[36, -10], [30, -10]], tete: [-102, -64] },
    { bassin: [46, -84], dos: -122, pieds: [[118, 0, 0], [110, 0, 0]], mains: [[48, -10], [42, -10]], tete: [-84, -66] }, {}),
  couche: vaEtVient(
    { bassin: [20, -92], dos: -90, pieds: [[92, 0, 0], [80, 0, 0]], mains: deuxMains(-46, -186), tete: [-122, -108] }, { bassin: [20, -92], dos: -90, pieds: [[92, 0, 0], [80, 0, 0]], mains: deuxMains(-36, -142), tete: [-122, -108] },
    {}, (p) => [{ forme: 'banc', en: [-52, -56] }, { forme: 'disque', en: p.mains[1], devant: true }]),
  mobilite: cycle((t) => image({ bassin: [16 * Math.sin(t), -106 + 4 * Math.cos(t)], dos: -9 * Math.sin(t), pieds: DE_FACE, mains: [[-46 + 16 * Math.sin(t), -112], [46 + 16 * Math.sin(t), -112]] }, { face: true, coude: 1 }), 6),
  ski: vaEtVient(
    { bassin: [-10, -108], dos: 6, pieds: COTE_A_COTE, mains: deuxMains(60, -224) }, { bassin: [-30, -88], dos: 40, pieds: COTE_A_COTE, mains: deuxMains(12, -84) },
    {}, (p) => [{ forme: 'corde', de: [96, -372], a: p.mains[1] }]),
  rameur: vaEtVient(
    { bassin: [-12, -52], dos: 24, pieds: [[86, -24, -34], [80, -22, -34]], mains: deuxMains(78, -92) }, { bassin: [-62, -52], dos: -14, pieds: [[86, -24, -34], [80, -22, -34]], mains: deuxMains(-30, -104) },
    {}, (p) => [{ forme: 'rail', en: [0, -14] }, { forme: 'corde', de: [150, -84], a: p.mains[1] }]),
  pousser: cycle((t) => image({ bassin: [-66, -88 - 4 * Math.abs(Math.sin(t))], dos: 52, pieds: [pasDeMarche(t, Math.PI, 40, -88), pasDeMarche(t, 0, 40, -88)], mains: deuxMains(64, -126) }, { effort: true }, [{ forme: 'traineau', en: [118, 0] }])),
  porter: cycle((t) => {
    const mains: [Point, Point] = [[24, -92], [-4, -92]];
    return image({ bassin: [0, -106 - 4 * Math.abs(Math.sin(t))], dos: 3, pieds: [pasDeMarche(t, Math.PI, 40), pasDeMarche(t, 0, 40)], mains }, {}, mains.map((en, i): Objet => ({ forme: 'kettlebell', en, devant: i === 1 })));
  }),
  burpee: (() => {
    const debout: Position = { bassin: [0, -108], dos: 2, pieds: COTE_A_COTE, mains: deuxMains(24, -104) };
    const accroupi: Position = { bassin: [-26, -56], dos: 52, pieds: [[-8, -2, 14], [4, -2, 14]], mains: deuxMains(50, -8) };
    const auSol: Position = { bassin: [-34, -48], dos: 84, pieds: PLANCHE.pieds, mains: deuxMains(38, -8) };
    const saut: Position = { bassin: [4, -142], dos: 4, pieds: [[-20, -30, 30], [-6, -30, 30]], mains: deuxMains(26, -290) };
    return { images: [image(debout), image(accroupi, { effort: true }), image(auSol, { effort: true }), image(saut)], suite: [0, 0, 1, 1, 2, 2, 2, 1, 1, 0, 3, 3, 0], parSeconde: 6 };
  })(),
  sauts: {
    images: [
      image({ bassin: [0, -106], dos: 0, pieds: [[-22, 0, 0], [22, 0, 0]], mains: symetrie(62, -100) }, { face: true, coude: -1 }),
      image({ bassin: [0, -118], dos: 0, pieds: [[-40, -12, 6], [40, -12, -6]], mains: symetrie(108, -188) }, { face: true, coude: 1 }),
      image({ bassin: [0, -102], dos: 0, pieds: [[-62, 0, 0], [62, 0, 0]], mains: symetrie(84, -246) }, { face: true, coude: 1 }),
    ], suite: [0, 1, 2, 2, 1, 0], parSeconde: 8,
  },
};
