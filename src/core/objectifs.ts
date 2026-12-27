import type { TypeCourse } from './types';

// Les objectifs « course » : ceux de l'inscription, plus le 5 km. Un chrono sur route et en Hyrox, une distance en trail.

export type CourseVisee = TypeCourse | '5 km';
/** Le chrono de départ en minutes, ou la distance de départ en km. */
export const COURSES_PROPOSEES: Record<CourseVisee, { minutes: number } | { km: number }> = {
  '5 km': { minutes: 25 }, '10 km': { minutes: 50 }, Semi: { minutes: 110 }, Marathon: { minutes: 240 },
  Hyrox: { minutes: 90 }, Trail: { km: 40 }, 'Ultra-trail': { km: 140 },
};
/** Distances possibles : un ultra commence après le marathon (42 km). */
const KM: Partial<Record<CourseVisee, readonly [number, number]>> = { Trail: [10, 80], 'Ultra-trail': [45, 330] };

export const dureeLisible = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}` : `${min} min`);

export function bornerKm(course: CourseVisee, km: number): number {
  const [min, max] = KM[course] ?? [1, 330];
  return Math.min(max, Math.max(min, km));
}

/** « Hyrox en 1 h 30 », « Trail 40 km ». */
export const libelleCourseVisee = (course: CourseVisee, minutes: number, km: number) =>
  ('km' in COURSES_PROPOSEES[course] ? `${course} ${km} km` : `${course} en ${dureeLisible(minutes)}`);
