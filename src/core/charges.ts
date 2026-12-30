import type { Profil } from './types';

// Les charges de la musculation. Tout part du max estimé sur chaque exercice : au début une valeur prudente,
// ensuite ce que l'utilisateur a vraiment soulevé. Chiffres tirés du rapport « Modèle de plans sportifs »,
// provisoires, à faire valider par un coach.

/** Répétitions possibles à 100, 90, 80, 70 et 60 % du max. Les jambes en font plus que le haut du corps. */
const PALIERS = [100, 90, 80, 70, 60];
const REPS_HAUT = [1, 4, 8.8, 14.1, 20.5];
const REPS_JAMBES = [1, 5, 10, 15, 21];

/** Quelle part du max (0,6 à 1) on peut soulever autant de fois avant d'échouer. */
export function partDuMax(reps: number, jambes: boolean): number {
  const r = jambes ? REPS_JAMBES : REPS_HAUT;
  if (reps <= 1) return 1;
  const i = r.findIndex((x) => x >= reps);
  if (i < 0) return 0.6;
  return (PALIERS[i - 1] - ((reps - r[i - 1]) / (r[i] - r[i - 1])) * 10) / 100;
}

/** Max estimé d'après une série menée au bout. */
export const maxEstime = (chargeKg: number, reps: number, jambes = false): number => Math.round(chargeKg / partDuMax(reps, jambes));

const arrondi = (kg: number) => Math.floor(kg / 2.5 + 1e-6) * 2.5;
/** La charge qui laisse `reserve` répétitions possibles à la fin de la série, arrondie vers le bas à 2,5 kg. */
export const chargePour = (max: number, reps: number, reserve: number, jambes: boolean): number => arrondi(max * partDuMax(reps + reserve, jambes));

export type Reference = 'squat' | 'couche';
export type Maxis = Record<string, number>;

/** Quart bas des max mesurés chez des débutants (avant 45 ans), pour un homme de 75 kg et une femme de 62 kg. */
const DEPART = { Homme: { squat: 76, couche: 45, poids: 75 }, Femme: { squat: 53, couche: 31, poids: 62 } };

/** Max de départ, volontairement bas : on ne connaît pas encore la personne. */
export function maxDepart(ref: Reference, p: Pick<Profil, 'sexe' | 'age' | 'poidsKg'>): number {
  const d = DEPART[p.sexe];
  const taille = Math.min(1.2, Math.max(0.7, (p.poidsKg / d.poids) ** 0.67));
  return d[ref] * taille * (p.age >= 45 || p.age < 18 ? 0.8 : 1);
}

/** Une série faite, à côté de ce qui était prévu. */
export type SerieMesuree = { reps: number; chargeKg: number; prevu: { reps: number; chargeKg: number; reserve: number } };

/**
 * Le max d'entraînement après une séance : c'est lui qui fait monter (ou baisser) les prochaines charges.
 * - Première fois : on prend ce qui a été soulevé.
 * - Tout est fait comme prévu : + 2 % si la séance était facile ou modérée (6 ou moins), + 1 % si elle était dure, rien au-delà de 8.
 * - Répétitions manquées ou charge baissée : on redescend. Jamais plus de 10 % d'écart en une séance.
 */
export function maxApresSeance(ancien: number | undefined, series: SerieMesuree[], difficulte: number, jambes: boolean): number | undefined {
  const utiles = series.filter((s) => s.chargeKg > 0 && s.reps > 0);
  if (!utiles.length) return ancien;
  const manque = (s: SerieMesuree) => s.reps < s.prevu.reps;
  const mesure = Math.max(...utiles.map((s) => s.chargeKg / partDuMax(s.reps + (manque(s) ? 0 : s.prevu.reserve), jambes)));
  if (ancien === undefined) return Math.round(mesure * 10) / 10;
  const baisse = utiles.some((s) => manque(s) || s.chargeKg < s.prevu.chargeKg);
  const vise = baisse ? mesure : Math.max(mesure, ancien * (difficulte <= 6 ? 1.02 : difficulte <= 8 ? 1.01 : 1));
  return Math.round(Math.min(ancien * 1.1, Math.max(ancien * 0.9, vise)) * 10) / 10;
}
