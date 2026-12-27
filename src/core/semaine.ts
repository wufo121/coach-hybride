import { effortsParSemaine, etapeDuPlan } from './carte';
import type { SeanceNotee, Suivi } from './journee';
import type { IdSeance, Profil } from './types';

// La vue semaine : ce qui est fait, et ce qui reste, posé sur les jours qui restent.
// Les jours sont une proposition : on fait ses séances quand on veut (rythme.ts).

export const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'] as const;

export type SeanceAVenir = {
  id: IdSeance;
  /** Le jour proposé (0 = lundi), ou `null` s'il ne reste plus assez de jours : on ne demande pas de rattraper. */
  jour: number | null;
};

/** Répartit `nombre` séances sur les jours de `debut` à dimanche, une par jour au plus, le plus espacées possible. */
export function repartir(nombre: number, debut: number): (number | null)[] {
  const libres = Math.max(0, 7 - debut);
  return Array.from({ length: nombre }, (_, i) => (i >= libres ? null : nombre >= libres ? debut + i : debut + Math.floor((i * libres) / nombre)));
}

export function semaineEnCours(profil: Pick<Profil, 'course' | 'seancesParSemaine' | 'enParallele'>, etapeActuelle: number, suivi: Suivi, faitAujourdhui: boolean): { total: number; faites: number; passees: SeanceNotee[]; aVenir: SeanceAVenir[] } {
  const total = effortsParSemaine(profil);
  const reste = Math.max(0, total - suivi.seancesSemaine - suivi.sauteesSemaine);
  const jours = repartir(reste, suivi.jourSemaine + (suivi.pause || (faitAujourdhui ? 1 : 0)));
  return {
    total, faites: suivi.seancesSemaine, passees: suivi.journal,
    aVenir: jours.map((jour, i) => ({ id: etapeDuPlan(profil, etapeActuelle + i).efforts[0], jour })),
  };
}
