import type { Pose } from './dessin';

// Les positions de l'avatar : debout, en fête, en effort, endormi, une foulée en 8 images, un squat en 6 images.

export type Humeur = 'calme' | 'content' | 'effort' | 'dort';

const CALME: Pose = {
  hanches: -106, epaules: -174, tete: [0, -250],
  pieds: [[-29, 0, 0], [29, 0, 0]], genoux: [[-25, -62], [25, -62]],
  coudes: [[-62, -138], [62, -138]], mains: [[-60, -100], [60, -100]],
};

export const POSES: Record<Humeur, Pose> = {
  calme: CALME,
  content: {
    hanches: -128, epaules: -196, tete: [0, -271], regard: 'joie', levres: 'rire',
    pieds: [[-60, -36, 20], [60, -36, -20]], genoux: [[-50, -94], [50, -94]],
    coudes: [[-92, -232], [92, -232]], mains: [[-106, -286], [106, -286]],
  },
  effort: {
    hanches: -98, epaules: -165, tete: [0, -241], regard: 'effort', levres: 'effort',
    pieds: [[-42, 0, 0], [42, 0, 0]], genoux: [[-42, -58], [42, -58]],
    coudes: [[-98, -156], [98, -156]], mains: [[-96, -210], [96, -210]],
  },
  dort: {
    hanches: -26, epaules: -92, tete: [4, -167], regard: 'ferme', levres: 'souffle',
    pieds: [[-72, 0, -14], [72, 0, 14]], genoux: [[-58, -58], [58, -58]],
    coudes: [[-66, -50], [66, -50]], mains: [[-58, -64], [58, -64]],
  },
};

/** Les yeux fermés, pour cligner. */
export const CALME_CLIN: Pose = { ...CALME, regard: 'ferme' };

/** Le milieu d'un membre plié : à `la` de `a` et `lb` de `b`, du côté `sens`. */
function pli(a: readonly [number, number], b: readonly [number, number], la: number, lb: number, sens: 1 | -1): [number, number] {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const d = Math.min(Math.hypot(dx, dy), la + lb - 0.1);
  const k = (la * la - lb * lb + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, la * la - k * k));
  const q = Math.hypot(dx, dy) || 1;
  return [a[0] + (dx * k + sens * dy * h) / q, a[1] + (dy * k - sens * dx * h) / q];
}

function foulee(i: number): Pose {
  const t = (2 * Math.PI * i) / 8;
  const saut = 12 * Math.abs(Math.sin(t + Math.PI / 4));
  const hanches = -101 - saut;
  // Le pied : au sol il recule, en l'air il revient devant, talon levé.
  const pied = (ph: number): [number, number, number] => {
    const [s, c] = [Math.sin(t + ph), Math.cos(t + ph)];
    return [70 * s + (c > 0 ? -12 * c : 0), -Math.max(0, c) * 46 - Math.max(0, -s) * 26 - saut * 0.4, c > 0 ? 42 * c - 18 * s : -14 * s + Math.max(0, -s) * 30];
  };
  const pieds = [pied(Math.PI), pied(0)] as const;
  const genou = (p: readonly [number, number, number]) => pli([2, hanches], [p[0] - 6, p[1] - 19], 45, 45, 1);
  const bras = (ph: number) => {
    const s = Math.sin(t + ph);
    const [ex, ey] = [ph ? 20 : -4, hanches - 62];
    const coude: [number, number] = [ex - 34 * s - 8, ey + 32 - 6 * Math.abs(s)];
    return { coude, main: [coude[0] + 30 - 8 * s, coude[1] - 8 + 18 * s] as [number, number] };
  };
  const [fond, devant] = [bras(Math.PI), bras(0)];
  return {
    profil: true, penche: 8, hanches, epaules: hanches - 68, tete: [12, hanches - 143], pieds,
    genoux: [genou(pieds[0]), genou(pieds[1])], coudes: [fond.coude, devant.coude], mains: [fond.main, devant.main],
  };
}
export const FOULEE: Pose[] = Array.from({ length: 8 }, (_, i) => foulee(i));

/** De combien le squat descend à chaque image (0 : debout). La barre, posée sur les épaules, descend avec. */
const DESCENTE = [0, 8, 26, 48, 62, 66];
const EPAULES_SQUAT = 172;
/** La hauteur de la barre à chaque image du squat. */
export const HAUTEUR_BARRE = DESCENTE.map((d) => EPAULES_SQUAT + 4 - d);

export const SQUAT: Pose[] = DESCENTE.map((d) => {
  const hanches = -104 + d, epaules = -EPAULES_SQUAT + d;
  const ecart = 34 + (d / 66) * 44;
  return {
    hanches, epaules, tete: [0, epaules - 75], regard: d > 20 ? 'effort' : 'ouvert', levres: d > 20 ? 'effort' : 'normal',
    pieds: [[-46, 0, -6], [46, 0, 6]], genoux: [[-ecart, (hanches - 22) / 2 - d * 0.12], [ecart, (hanches - 22) / 2 - d * 0.12]],
    coudes: [[-92, epaules + 44], [92, epaules + 44]], mains: [[-104, epaules - 4], [104, epaules - 4]],
  };
});
