import { sequence } from './carte';
import { chargeSeance, pointsSeance } from './effort';
import { apresEtape, apresCheckIn, apresSeance, lendemain, nouveauSuivi, type Suivi } from './journee';
import { SEANCES } from './seances';
import type { IdSeance, Profil } from './types';

// Données de démo, pour le mode dev : plusieurs semaines passées + le début de la semaine en cours.
// Elles remplissent l'écran Progrès (rang, comparaison, graphiques, rythme, historique) sans attendre des semaines.

export type SeanceDemo = { joursAvant: number; id: IdSeance; dureeMin: number; difficulte: number; points: number };

/** Jours de séance dans la semaine (lundi = 0) : 4 séances. */
const JOURS_SEANCE = [0, 1, 3, 5];

export function donneesDemo(profil: Pick<Profil, 'course' | 'seancesParSemaine' | 'enParallele'>, jourSemaine: number, semaines = 8): { suivi: Suivi; seances: SeanceDemo[] } {
  const ordre = sequence(profil);
  // On démarre un lundi, N semaines + les jours déjà passés de cette semaine avant aujourd'hui.
  const nbJours = semaines * 7 + jourSemaine;
  let suivi = nouveauSuivi(0);
  const seances: SeanceDemo[] = [];
  for (let i = 0; i < nbJours; i++) {
    suivi = apresCheckIn(suivi);
    if (JOURS_SEANCE.includes(i % 7)) {
      const id = ordre[seances.length % ordre.length];
      // La charge monte doucement de semaine en semaine : le rythme reste « bien dosé ».
      const semaine = Math.floor(i / 7);
      const dureeMin = Math.round((SEANCES[id].dureeMin * (0.85 + (0.2 * semaine) / semaines)) / 5) * 5;
      const difficulte = 5 + (seances.length % 4);
      const { points } = pointsSeance(SEANCES[id], dureeMin, difficulte);
      suivi = apresEtape(apresSeance(suivi, chargeSeance(dureeMin, difficulte)));
      seances.push({ joursAvant: nbJours - i, id, dureeMin, difficulte, points });
    }
    suivi = lendemain(suivi);
  }
  return { suivi, seances };
}
