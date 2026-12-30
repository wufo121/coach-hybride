// La progression de semaine en semaine : la course et la musculation montent ensemble et s'allègent ensemble.
// Seuils provisoires, à faire valider par un coach.

/** Où on en est : la semaine du plan, le volume de départ (voir niveau.ts), et les max déjà mesurés, par nom d'exercice. */
export type Avancee = { semaine: number; volume?: number; depuis?: number; maxis?: Record<string, number> };

/** Une semaine sur quatre est allégée (la semaine 0 est la première du plan). */
export const semaineAllegee = (semaine: number) => semaine % 4 === 3;

const MONTEE_PAR_SEMAINE = 0.035;
const MONTEE_MAX = 1.4;

/**
 * Ce qu'on fait de volume en course par rapport à la première semaine : + 3,5 % par semaine, jamais plus de 40 % en tout,
 * 70 % en semaine allégée. `depuis` : la semaine où la personne a dit combien elle courait. Avant la course, on relâche : 70 % deux semaines avant, 50 % la dernière.
 */
export function volumeCourse(semaine: number, joursAvantCourse: number | null = null, depuis = 0): number {
  const montee = Math.min(MONTEE_MAX, (1 + MONTEE_PAR_SEMAINE) ** Math.max(0, semaine - depuis));
  if (joursAvantCourse !== null && joursAvantCourse >= 0 && joursAvantCourse <= 14) return montee * (joursAvantCourse <= 7 ? 0.5 : 0.7);
  return montee * (semaineAllegee(semaine) ? 0.7 : 1);
}

export type Role = 'principal' | 'accessoire' | 'isolation' | 'gainage';
export type But = 'muscle' | 'force' | 'equilibre';
export type Prescription = { series: number; reps: number; reserve: number; reposSec: number };

const SERIES: Record<Role, number> = { principal: 4, accessoire: 3, isolation: 4, gainage: 3 };

/** Séries, répétitions, répétitions gardées en réserve et repos, selon le rôle de l'exercice, le but et la semaine du plan. */
export function prescrire(role: Role, but: But, semaine: number, jambes: boolean, habitue = false): Prescription {
  const debut = semaine < 4 && !habitue; // le premier mois, sauf si on a l'habitude, on apprend les gestes avec une charge modérée
  const lourd = !debut && but !== 'muscle';
  const base = role === 'principal' ? (lourd ? { reps: 5, reserve: 2, reposSec: jambes ? 180 : 120 } : { reps: 8, reserve: debut ? 3 : 2, reposSec: 120 })
    : role === 'accessoire' ? { reps: 10, reserve: debut ? 3 : 2, reposSec: 90 }
    : role === 'isolation' ? { reps: 12, reserve: 2, reposSec: 60 }
    : { reps: 1, reserve: 0, reposSec: 45 };
  const series = SERIES[role] + (but === 'muscle' && role === 'accessoire' ? 1 : 0);
  if (semaineAllegee(semaine)) return { ...base, reserve: role === 'gainage' ? 0 : base.reserve + 1, series: Math.max(2, Math.round(series * 0.6)) };
  return { ...base, series: semaine < 2 ? Math.max(2, series - 1) : series };
}
