import type { Seance } from './types';

// Deux chiffres à ne pas confondre :
// - la charge (minutes × difficulté) dit combien le corps a encaissé. Elle surveille le rythme, elle ne fait rien gagner.
//   Mémoire, chapitres 1 et 3 : charge perçue de Foster, et ratio de charge aiguë sur chronique (ACWR) de Gabbett ;
// - les points d'effort font monter de rang. Ils récompensent l'intensité prévue : forcer plus ou plus longtemps ne rapporte rien.

/** La charge d'une séance = minutes × difficulté ressentie (1 à 10). */
export function chargeSeance(dureeMin: number, difficulte: number): number {
  return Math.round(dureeMin * difficulte);
}

/** Une minute de la séance prévue, à la bonne intensité. La même pour toutes les séances : une sortie facile vaut autant qu'une dure. */
export const POINTS_PAR_MINUTE = 4;

const CIBLES_ZONE = { 1: [1, 3], 2: [2, 4], 3: [5, 7], 4: [7, 9], 5: [8, 10] } as const;

/** La difficulté visée (de, à) sur 10. Seuils provisoires, à valider avec un coach. */
export function difficulteVisee(s: Pick<Seance, 'id' | 'zone'>): readonly [number, number] {
  if (s.zone) return CIBLES_ZONE[s.zone];
  if (s.id === 'leger' || s.id === 'decouverte') return [1, 4];
  return s.id === 'hyrox' ? [6, 8] : [5, 8];
}

export type RespectIntensite = 'juste' | 'trop-dur' | 'plus-facile';
export type BilanPoints = { points: number; intensite: RespectIntensite; visee: readonly [number, number] };

/**
 * Les points d'une séance : les minutes prévues, si l'intensité est respectée.
 * - Trop dur : un quart des points en moins par cran au-dessus de la cible (un quart reste acquis).
 * - Plus facile que prévu : un quart en moins au plus, se ménager n'est pas une faute.
 * - Les minutes au-delà de la durée prévue ne comptent pas.
 */
export function pointsSeance(s: Pick<Seance, 'id' | 'zone' | 'dureeMin'>, dureeMin: number, difficulte: number): BilanPoints {
  const visee = difficulteVisee(s);
  const exces = difficulte - visee[1];
  const part = exces > 0 ? Math.max(0.25, 1 - exces * 0.25) : difficulte < visee[0] ? 0.75 : 1;
  return {
    points: Math.round(Math.min(dureeMin, s.dureeMin) * POINTS_PAR_MINUTE * part), visee,
    intensite: exces > 0 ? 'trop-dur' : difficulte < visee[0] ? 'plus-facile' : 'juste',
  };
}

/**
 * Ratio entre la charge des 7 derniers jours et la moyenne hebdomadaire
 * des 4 semaines précédentes. Autour de 1 : charge stable.
 */
export function ratioCharge(charge7Jours: number, charges4Semaines: number[]): number {
  if (charges4Semaines.length === 0) return 1;
  const chronique = charges4Semaines.reduce((a, b) => a + b, 0) / charges4Semaines.length;
  return chronique > 0 ? charge7Jours / chronique : 1;
}

export type Rythme = 'Trop peu' | 'Bien dosé' | 'Trop vite';

/** Seuils provisoires (0,8 et 1,3), à valider avec un coach. */
export function rythme(ratio: number): Rythme {
  if (ratio > 1.3) return 'Trop vite';
  if (ratio < 0.8) return 'Trop peu';
  return 'Bien dosé';
}

/** 1RM estimé par la formule d'Epley. */
export function maxEstime(chargeKg: number, reps: number): number {
  return Math.round(chargeKg * (1 + reps / 30));
}
