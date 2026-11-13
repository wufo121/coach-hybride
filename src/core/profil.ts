import type { Profil } from './types';

// Bornes du profil : les mêmes que celles du backend (backend/app/schemas.py, ProfilMaj).
// Une valeur hors bornes ferait refuser toute la synchronisation du profil.
export const LIMITES = {
  age: [14, 90],
  poidsKg: [35, 200],
  poidsCibleKg: [35, 200],
  tailleCm: [120, 230],
  seancesParSemaine: [1, 7],
} as const satisfies Partial<Record<keyof Profil, readonly [number, number]>>;

export function borner(cle: keyof typeof LIMITES, valeur: number): number {
  const [min, max] = LIMITES[cle];
  return Math.min(max, Math.max(min, valeur));
}
