import { PENTE_ROULANTE, penteCourse, seancePour } from './denivele';
import { SEANCES } from './seances';
import type { IdSeance, NiveauFeu, Profil, Seance } from './types';

// Le plan de la semaine dépend de la « famille » de l'objectif.
export type Famille = 'hyrox' | 'route' | 'trail' | 'sans-course';

export function famille(profil: Pick<Profil, 'course'>): Famille {
  const type = profil.course?.type;
  if (!type) return 'sans-course';
  if (type === 'Hyrox') return 'hyrox';
  if (type === 'Trail' || type === 'Ultra-trail') return 'trail';
  return 'route';
}

/** Semaine type, du lundi au dimanche. `null` = repos. */
const MODELES: Record<Famille, (IdSeance | null)[]> = {
  hyrox: ['ef45', 'bas', 'haut', 'frac', null, 'hyrox', null],
  route: ['ef45', 'bas', 'haut', 'frac', null, 'longr', null],
  trail: ['ef45', 'bas', 'haut', 'cotes', null, 'long', 'rando'],
  'sans-course': ['ef45', 'bas', 'haut', 'tempo', null, 'bas', null],
};

/** Construit la semaine et retire des séances du week-end si l'utilisateur en veut moins. */
export function construireSemaine(profil: Pick<Profil, 'course' | 'seancesParSemaine'>): (IdSeance | null)[] {
  const semaine = [...MODELES[famille(profil)]];
  let nombre = semaine.filter(Boolean).length;
  for (const jour of [6, 5]) {
    if (nombre > profil.seancesParSemaine && semaine[jour]) {
      semaine[jour] = null;
      nombre--;
    }
  }
  return semaine;
}

/**
 * Une étape du plan = un jour d'entraînement : 1 effort, ou 2 (course + renfo) les jours « doubles ».
 * Pas de jour imposé : on fait les étapes de la semaine quand on veut (voir rythme.ts).
 */
export type Etape = { efforts: IdSeance[] };

/** Les courses de la semaine selon l'objectif, de la plus importante à la moins importante. */
const COURSES: Record<Famille, IdSeance[]> = {
  route: ['ef45', 'longr', 'frac', 'tempo'],
  trail: ['ef45', 'long', 'cotes', 'rando'],
  hyrox: ['ef45', 'frac', 'tempo'],
  'sans-course': ['ef45', 'tempo'],
};
/** Trail presque plat : du fractionné et de l'endurance plutôt que des côtes et de la rando. */
const TRAIL_ROULANT: IdSeance[] = ['ef45', 'long', 'frac', 'tempo'];
/** Courses tranquilles : on peut leur ajouter un renfo le même jour. */
const COURSES_FACILES: IdSeance[] = ['easy', 'ef45', 'rando', 'tempo'];
const LONGUES: IdSeance[] = ['long', 'longr'];
const DURES: IdSeance[] = ['frac', 'cotes'];

/**
 * Plan d'une semaine type (simulation par règles, en attendant le vrai calcul du plan).
 * - Courses selon l'objectif (et le dénivelé en trail), renfo selon les objectifs en parallèle (2 séances, 3 si muscle ou force).
 * - Autant d'étapes que de jours d'entraînement choisis. S'il y a plus d'efforts que de jours,
 *   un renfo rejoint une course facile : l'étape devient double.
 * - Ordre : jamais deux séances dures de suite, la sortie longue en fin de semaine.
 */
export function planSemaine(profil: Pick<Profil, 'course' | 'seancesParSemaine' | 'enParallele'>): Etape[] {
  const jours = Math.max(1, Math.min(7, profil.seancesParSemaine));
  const fam = famille(profil);
  const muscle = profil.enParallele.some((o) => o === 'Plus de muscle' || o === 'Prise de force');
  const forces: IdSeance[] = fam === 'hyrox' ? ['hyrox', 'bas', 'haut'] : ['bas', 'haut'];
  if (muscle) forces.push('complet');
  if (fam === 'sans-course') forces.push(muscle ? 'bas' : 'complet');

  // Pas plus de 1,5 effort par jour en moyenne : on retire d'abord les courses les moins importantes, puis un renfo.
  const pente = penteCourse(profil.course);
  const courses = [...(pente !== null && pente < PENTE_ROULANTE ? TRAIL_ROULANT : COURSES[fam])];
  const max = jours + Math.ceil(jours / 2);
  while (courses.length + forces.length > max && courses.length > 1) courses.pop();
  while (courses.length + forces.length > max && forces.length > 1) forces.pop();
  // Plus de jours que d'efforts : on complète par de l'endurance facile.
  while (courses.length + forces.length < jours) courses.push('easy');

  // Doubles : chaque renfo en trop rejoint la course la plus facile encore seule.
  let doubles = courses.length + forces.length - jours;
  const etapes: Etape[] = courses.map((id) => ({ efforts: [id] }));
  const seuls = [...forces];
  const facilite = (id: IdSeance) => (COURSES_FACILES.includes(id) ? COURSES_FACILES.indexOf(id) : 10 + (LONGUES.includes(id) ? 1 : 0));
  for (const e of [...etapes].sort((a, b) => facilite(a.efforts[0]) - facilite(b.efforts[0]))) {
    if (doubles <= 0 || !seuls.length) break;
    e.efforts.push(seuls.shift()!);
    doubles--;
  }
  etapes.push(...seuls.map((id) => ({ efforts: [id] })));

  // Ordre de la semaine : doubles, séances dures, renfos, courses faciles en alternance ; la longue à la fin.
  const groupe = (e: Etape) => (LONGUES.includes(e.efforts[0]) ? 4 : e.efforts.length > 1 ? 0 : DURES.includes(e.efforts[0]) ? 1 : SEANCES[e.efforts[0]].type === 'force' ? 2 : 3);
  const files = [0, 1, 2, 3].map((g) => etapes.filter((e) => groupe(e) === g));
  const ordre: Etape[] = [];
  while (files.some((f) => f.length)) for (const f of files) if (f.length) ordre.push(f.shift()!);
  return [...ordre, ...etapes.filter((e) => groupe(e) === 4)];
}

/**
 * Adapte un effort prévu au feu du jour.
 * Vert : on garde. Orange : une course dure devient 40 min faciles, un renfo devient un renfo léger.
 * Rouge : récupération (course) ou gainage et mobilité (renfo).
 * `course` : la course préparée, pour donner aux sorties de trail la bonne pente.
 */
export function adapterSeance(prevue: IdSeance | null, feu: NiveauFeu, course: Profil['course'] = null): Seance | null {
  if (!prevue) return null;
  const seance = seancePour(prevue, course);
  const force = seance.type === 'force';
  if (feu === 'rouge') return force ? SEANCES.leger : SEANCES.recov;
  if (feu === 'orange' && force) return SEANCES.leger;
  if (feu === 'orange' && (seance.zone ?? 0) >= 3) return SEANCES.easy;
  return seance;
}

/** Date au format AAAA-MM-JJ dans le fuseau du téléphone (toISOString, lui, passe en UTC et peut reculer d'un jour). */
export function dateLocale(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Date dans N semaines, au format AAAA-MM-JJ local. */
export function dateDansSemaines(semaines: number, depart: Date = new Date()): string {
  const d = new Date(depart);
  d.setDate(d.getDate() + semaines * 7);
  return dateLocale(d);
}

/** Nombre de jours avant la course, à partir d'une date donnée. */
export function joursAvantCourse(dateCourse: string, aujourdhui: Date = new Date()): number {
  const course = new Date(`${dateCourse}T00:00:00`);
  const debut = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate());
  return Math.max(0, Math.round((course.getTime() - debut.getTime()) / 86_400_000));
}
