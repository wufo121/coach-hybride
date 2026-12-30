import { SEANCES } from './seances';
import type { IdSeance, Profil, Seance } from './types';

// Le dénivelé compte autant que la distance en trail. On raisonne en « km-effort » :
// 100 m de montée coûtent autant que 1 km de plat (0,9 mesuré sur 22 625 traileurs, 1 dans la règle ITRA).
// La part de pente à l'entraînement et les seuils sont provisoires, à faire valider par un coach.

type Course = Profil['course'];

export const kmEffort = (km: number, denivele: number): number => km + denivele / 100;

export const estCourseTrail = (course: Course): boolean => course?.type === 'Trail' || course?.type === 'Ultra-trail';

/** Mètres de montée par km de la course. `null` : pas un trail, ou dénivelé pas encore donné (comptes d'avant). */
export function penteCourse(course: Course): number | null {
  return course && estCourseTrail(course) && course.km > 0 && course.denivele !== undefined ? course.denivele / course.km : null;
}

/** En dessous, un trail est « roulant » : la vitesse compte plus que les côtes. */
export const PENTE_ROULANTE = 20;
/** Au-delà, une sortie d'entraînement n'imite plus la course : trop raide pour courir. */
const PENTE_MAX = 80;
const SEMAINES_DE_MONTEE = 12;

/** Part de la pente de la course à l'entraînement : la moitié 12 semaines avant ou plus, toute la pente 2 semaines avant. */
export function partDePente(jours: number): number {
  const avancee = (SEMAINES_DE_MONTEE - jours / 7) / (SEMAINES_DE_MONTEE - 2);
  return 0.5 + 0.5 * Math.min(1, Math.max(0, avancee));
}

const joursAvant = (date: string, d: Date) =>
  Math.round((new Date(`${date}T00:00:00`).getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 86_400_000);

/**
 * La séance du catalogue, à la pente de la course préparée.
 * Même effort au total : quand ça monte plus, il y a moins de km. La durée ne change pas.
 */
export function seancePour(id: IdSeance, course: Course, aujourdhui: Date = new Date()): Seance {
  const seance = SEANCES[id];
  const pente = penteCourse(course);
  if (pente === null || !course || (id !== 'long' && id !== 'rando') || !seance.km) return seance;
  const visee = Math.min(PENTE_MAX, pente) * partDePente(joursAvant(course.date, aujourdhui));
  const km = kmEffort(seance.km, seance.denivele ?? 0) / (1 + visee / 100);
  return { ...seance, km: Math.round(km * 2) / 2, denivele: Math.round((km * visee) / 50) * 50 || undefined };
}

const suite = (max: number, pas: number) => Array.from({ length: Math.floor(max / pas) + 1 }, (_, i) => i * pas);
/** Les dénivelés proposés pour une distance : jusqu'à 100 m par km. */
export const denivelesTrail = (km: number): number[] => suite(km * 100, km > 90 ? 250 : 100);
/** Là où la liste s'ouvre (35 m par km), jamais choisi d'avance. */
export function repereDenivele(km: number): number {
  return denivelesTrail(km).reduce((a, b) => (Math.abs(b - km * 35) < Math.abs(a - km * 35) ? b : a), 0);
}
