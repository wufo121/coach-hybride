import type { ObjectifCarte } from './carte';
import { semaineDeLaCase } from './rythme';

// Le sentier : la logique de la carte.
// 1. Une séance finie = une case. Les cases d'une semaine mènent à un refuge ; il s'allume si aucune n'a été sautée.
// 2. Le paysage dit où on en est du plan : la vallée au début, les neiges à l'arrivée, le sommet = le jour de la course.

/** Les paysages, du départ au sommet. L'indice sert aussi à choisir le décor (features/carte/Decor.tsx). */
export const PAYSAGES = ['La vallée', 'La forêt', 'Le lac', 'Le col', 'La crête', 'Les neiges'] as const;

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
export type EtatRefuge = 'avenir' | 'allume' | 'eteint';

export function etatRefuge(semaine: number, casesParSemaine: number, caseActuelle: number, casesSautees: number[]): EtatRefuge {
  if (caseActuelle < (semaine + 1) * casesParSemaine) return 'avenir';
  return casesSautees.some((c) => semaineDeLaCase(c, casesParSemaine) === semaine) ? 'eteint' : 'allume';
}

/** Cases à finir avant le prochain refuge (au moins 1 : la case actuelle). */
export const casesAvantRefuge = (caseActuelle: number, casesParSemaine: number) => casesParSemaine - (caseActuelle % casesParSemaine);

/** Nombre de refuges allumés depuis le départ. */
export function refugesAllumes(casesParSemaine: number, caseActuelle: number, casesSautees: number[]): number {
  return Array.from({ length: semaineDeLaCase(caseActuelle, casesParSemaine) }, (_, s) => s)
    .filter((s) => etatRefuge(s, casesParSemaine, caseActuelle, casesSautees) === 'allume').length;
}
