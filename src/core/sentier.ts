import type { ObjectifCarte } from './carte';
import { semaineDeLaCase } from './rythme';

// Le parcours : la logique de la carte.
// 1. Une séance finie = une case. Les cases d'une semaine mènent à un ravito ; il s'allume si aucune n'a été sautée.
// 2. Le paysage dit où on en est du plan : le parc au début, le stade de nuit à l'arrivée, le jour de la course.
// 3. On ne montre pas le décor suivant : on dit seulement dans combien de cases on le découvre.

/** Les paysages, du départ au sommet. L'indice sert aussi à choisir l'image (MONDES dans constants/images.ts). */
export const PAYSAGES = ['Le parc', 'La ville', 'La plage', 'La forêt', 'La neige', 'Le stade'] as const;

/** La case du sommet : la course, sinon l'objectif le plus lointain. `null` sans objectif. */
export function caseSommet(objectifs: ObjectifCarte[]): number | null {
  const course = objectifs.find((o) => o.id === 'course');
  if (course) return course.caseCible;
  return objectifs.length ? Math.max(...objectifs.map((o) => o.caseCible)) : null;
}

/** Le paysage d'une semaine (indice dans PAYSAGES). Après le sommet, ou sans objectif, les paysages s'enchaînent. */
export function paysageDeLaSemaine(semaine: number, casesParSemaine: number, sommet: number | null): number {
  const n = PAYSAGES.length;
  if (sommet === null) return semaine % n;
  const semaineSommet = semaineDeLaCase(sommet, casesParSemaine);
  if (semaine > semaineSommet) return (semaine - semaineSommet - 1) % n;
  return semaineSommet === 0 ? n - 1 : Math.round((semaine / semaineSommet) * (n - 1));
}

/** Avant d'y arriver : `avenir`. Une fois atteint : `allume` si toutes les cases de la semaine sont faites, `eteint` si une a été sautée. */
export type EtatRavito = 'avenir' | 'allume' | 'eteint';

export function etatRavito(semaine: number, casesParSemaine: number, caseActuelle: number, casesSautees: number[]): EtatRavito {
  if (caseActuelle < (semaine + 1) * casesParSemaine) return 'avenir';
  return casesSautees.some((c) => semaineDeLaCase(c, casesParSemaine) === semaine) ? 'eteint' : 'allume';
}

/** Cases à finir avant le prochain ravito (au moins 1 : la case actuelle). */
export const casesAvantRavito = (caseActuelle: number, casesParSemaine: number) => casesParSemaine - (caseActuelle % casesParSemaine);

/** Nombre de ravitos allumés depuis le départ. */
export function ravitosAllumes(casesParSemaine: number, caseActuelle: number, casesSautees: number[]): number {
  return Array.from({ length: semaineDeLaCase(caseActuelle, casesParSemaine) }, (_, s) => s)
    .filter((s) => etatRavito(s, casesParSemaine, caseActuelle, casesSautees) === 'allume').length;
}

/** Les paysages déjà traversés, celui d'aujourd'hui compris (indices dans PAYSAGES, dans l'ordre de la découverte). */
export function paysagesDecouverts(caseActuelle: number, casesParSemaine: number, sommet: number | null): number[] {
  const semaines = Array.from({ length: semaineDeLaCase(caseActuelle, casesParSemaine) + 1 }, (_, s) => s);
  return [...new Set(semaines.map((s) => paysageDeLaSemaine(s, casesParSemaine, sommet)))];
}

/** Le prochain paysage jamais vu, et le nombre de cases avant d'y entrer. `null` si tout est découvert. */
export function prochainPaysage(caseActuelle: number, casesParSemaine: number, sommet: number | null): { paysage: number; dans: number } | null {
  const vus = paysagesDecouverts(caseActuelle, casesParSemaine, sommet);
  if (vus.length === PAYSAGES.length) return null;
  const semaine = semaineDeLaCase(caseActuelle, casesParSemaine);
  // Au pire, il faut finir le plan puis refaire un tour des paysages.
  const horizon = Math.max(semaine, sommet === null ? 0 : semaineDeLaCase(sommet, casesParSemaine)) + PAYSAGES.length;
  for (let s = semaine + 1; s <= horizon; s++) {
    const paysage = paysageDeLaSemaine(s, casesParSemaine, sommet);
    if (!vus.includes(paysage)) return { paysage, dans: s * casesParSemaine - caseActuelle };
  }
  return null;
}
