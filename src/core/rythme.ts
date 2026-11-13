// Le rythme : on avance à sa vitesse, une case n'est pas un jour.
// Deux garde-fous seulement, pour ne pas se blesser (seuils provisoires) :
// - 2 efforts au plus par jour (une case double, ou deux cases simples) ;
// - pas plus d'une semaine d'avance sur le plan : les cases de la semaine suivante s'ouvrent lundi.

export const EFFORTS_MAX_PAR_JOUR = 2;

export type EtatRythme = {
  caseActuelle: number;
  casesParSemaine: number;
  /** Semaines déjà commencées depuis le début du plan (0 = la première). */
  semaine: number;
  effortsDuJour: number;
};

/** Semaine du plan (0 = la première) à laquelle appartient une case. */
export const semaineDeLaCase = (c: number, casesParSemaine: number) => Math.floor(c / Math.max(1, casesParSemaine));

/** La phrase qui explique pourquoi on ne peut pas faire d'effort maintenant, ou `null` si on peut. */
export function blocage(r: EtatRythme): string | null {
  if (r.effortsDuJour >= EFFORTS_MAX_PAR_JOUR) {
    return `${EFFORTS_MAX_PAR_JOUR} efforts aujourd'hui, c'est le maximum : tu progresses aussi en récupérant. La suite demain.`;
  }
  if (semaineDeLaCase(r.caseActuelle, r.casesParSemaine) > r.semaine) {
    return `Semaine ${r.semaine + 1} bouclée, bravo ! Les cases de la semaine ${r.semaine + 2} s'ouvrent lundi : aller plus vite augmenterait le risque de blessure.`;
  }
  return null;
}

/** Cases encore disponibles cette semaine (ce qu'il reste avant d'être en avance). */
export function casesRestantesSemaine(r: EtatRythme): number {
  return Math.max(0, (r.semaine + 1) * r.casesParSemaine - r.caseActuelle);
}

/**
 * Sauter une case (pas la forme, pas pu s'entraîner) : on passe à la suivante sans points.
 * Possible même après 2 efforts dans la journée, mais pas pour prendre de l'avance sur la semaine.
 */
export function peutSauter(r: EtatRythme): boolean {
  return semaineDeLaCase(r.caseActuelle, r.casesParSemaine) <= r.semaine;
}
