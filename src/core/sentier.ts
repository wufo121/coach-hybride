import type { ObjectifCarte } from './carte';
import { semaineDeLaCase } from './rythme';

// Le parcours : la logique de la carte.
// 1. Une séance finie = une case. Les cases d'une semaine mènent à un ravito ; il s'allume si aucune n'a été sautée.
// 2. Le paysage dit où on en est du plan : le réveil au début, la finale de nuit à l'arrivée, le jour de la course.

/** Les paysages, du départ au sommet. L'indice sert aussi à choisir le décor (features/carte/Decor.tsx). */
export const PAYSAGES = ['Le réveil', 'Les haies', 'Le bassin', 'La salle', 'Les gradins', 'La finale'] as const;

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
