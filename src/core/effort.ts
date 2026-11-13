// Points d'effort et rythme de progression.
// Mémoire, chapitres 1 et 3 : charge perçue de Foster (durée × difficulté)
// et ratio de charge aiguë sur chronique (ACWR) de Gabbett.

/** Une séance = minutes × difficulté ressentie (1 à 10). */
export function pointsEffort(dureeMin: number, difficulte: number): number {
  return Math.round(dureeMin * difficulte);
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
