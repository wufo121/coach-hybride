// Le rythme : on fait ses séances quand on veut dans la semaine.
// Deux garde-fous, pour ne pas se blesser (seuils provisoires) :
// - 2 efforts au plus par jour (l'app en propose une ; la deuxième, c'est la personne qui la demande) ;
// - pas plus que les séances prévues dans la semaine, même pour rattraper une semaine creuse : la route repart lundi.

export const EFFORTS_MAX_PAR_JOUR = 2;

export type EtatRythme = {
  /** Séances du plan pour une semaine. */
  effortsParSemaine: number;
  /** Séances faites (récups comprises) ou sautées cette semaine. */
  effortsSemaine: number;
  effortsDuJour: number;
  /** Reprise après une douleur : une seule séance par jour. */
  uneParJour?: boolean;
};

/** La phrase qui explique pourquoi on ne peut pas faire d'effort maintenant, ou `null` si on peut. */
export function blocage(r: EtatRythme): string | null {
  if (r.effortsSemaine >= r.effortsParSemaine) {
    return 'Ta semaine est bouclée, bravo ! La route repart lundi : en faire plus augmenterait surtout le risque de blessure.';
  }
  if (r.uneParJour && r.effortsDuJour >= 1) return 'Une seule séance par jour pendant ta reprise. La suite demain.';
  if (r.effortsDuJour >= EFFORTS_MAX_PAR_JOUR) {
    return `${EFFORTS_MAX_PAR_JOUR} efforts aujourd'hui, c'est le maximum : tu progresses aussi en récupérant. La suite demain.`;
  }
  return null;
}

/**
 * Sauter une séance (pas la forme, pas pu s'entraîner) : le plan passe à la suivante, la route ne bouge pas.
 * Possible même après 2 efforts dans la journée, tant que la semaine n'est pas bouclée.
 */
export const peutSauter = (r: EtatRythme) => r.effortsSemaine < r.effortsParSemaine;
