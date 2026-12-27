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
 * Une étape du plan = une séance. Pas de jour imposé : on fait celles de la semaine quand on veut (voir rythme.ts).
 * `efforts` est une liste parce que les comptes d'avant avaient des jours doubles ; le plan n'en met plus qu'un.
 */
export type Etape = { efforts: IdSeance[] };

/** Les courses de la semaine selon l'objectif, de la plus importante à la moins importante. */
const COURSES: Record<Famille, IdSeance[]> = {
  route: ['ef45', 'longr', 'frac', 'tempo'],
  trail: ['ef45', 'long', 'cotes', 'rando'],
  hyrox: ['ef45', 'frac', 'tempo'],
  'sans-course': ['ef45', 'tempo'],
};
/** Les renfos, pareil. Quand il n'y en a qu'un ou deux, ils doivent travailler tout le corps. */
function renfos(fam: Famille, nombre: number): IdSeance[] {
  if (nombre <= 0) return [];
  if (fam === 'hyrox') return nombre === 1 ? ['hyrox'] : nombre === 2 ? ['hyrox', 'complet'] : ['hyrox', 'bas', 'haut', 'complet'].slice(0, nombre) as IdSeance[];
  return nombre === 1 ? ['complet'] : (['bas', 'haut', 'complet'] as IdSeance[]).slice(0, nombre);
}
/** Les plus exigeantes : à la fin de la semaine, le plus loin possible du fractionné. */
const EN_DERNIER: IdSeance[] = ['long', 'longr', 'hyrox'];
const DURES: IdSeance[] = ['frac', 'cotes'];

/**
 * Plan d'une semaine type (simulation par règles, en attendant le vrai calcul du plan).
 * - Exactement le nombre de séances choisi : 4 séances par semaine, c'est 4 séances, pas 4 jours à 2 séances.
 * - Moitié course, moitié renfo ; la séance impaire va à la course, ou au renfo si on vise du muscle ou de la force.
 * - Ordre : une facile pour commencer, jamais deux séances dures de suite, la plus longue à la fin.
 */
export function planSemaine(profil: Pick<Profil, 'course' | 'seancesParSemaine' | 'enParallele'>): Etape[] {
  const total = Math.max(1, Math.min(7, profil.seancesParSemaine));
  const fam = famille(profil);
  const muscle = profil.enParallele.some((o) => o === 'Plus de muscle' || o === 'Prise de force');
  const forces = renfos(fam, muscle || fam === 'sans-course' ? Math.ceil(total / 2) : Math.min(fam === 'hyrox' ? 3 : 2, Math.floor(total / 2)));
  const courses = COURSES[fam].slice(0, total - forces.length);
  while (courses.length + forces.length < total) courses.push('easy');

  const toutes = [...courses, ...forces];
  const groupe = (id: IdSeance) => (EN_DERNIER.includes(id) ? 3 : DURES.includes(id) ? 1 : SEANCES[id].type === 'force' ? 2 : 0);
  const files = [0, 1, 2].map((g) => toutes.filter((id) => groupe(id) === g));
  const ordre: IdSeance[] = [];
  while (files.some((f) => f.length)) for (const f of files) if (f.length) ordre.push(f.shift()!);
  return [...ordre, ...toutes.filter((id) => groupe(id) === 3)].map((id) => ({ efforts: [id] }));
}

/** Au-delà, une course n'a pas sa place dans les premiers jours sans douleur. */
const MINUTES_MAX_REPRISE = 45;

/**
 * Adapte un effort prévu au feu du jour.
 * Vert : on garde. Orange : une course dure devient 40 min faciles, un renfo devient un renfo léger.
 * Rouge : récupération (course) ou gainage et mobilité (renfo).
 * `reprise` : le palier après une douleur (douleur.ts). Palier 1 : récup ou renfo léger. Palier 2 : rien de dur ni de long.
 */
export function adapterSeance(prevue: IdSeance | null, feu: NiveauFeu, reprise: 1 | 2 | null = null): Seance | null {
  if (!prevue) return null;
  const seance = SEANCES[prevue];
  const force = seance.type === 'force';
  if (feu === 'rouge' || reprise === 1) return force ? SEANCES.leger : SEANCES.recov;
  if ((feu === 'orange' || reprise) && force) return SEANCES.leger;
  if (reprise && seance.dureeMin > MINUTES_MAX_REPRISE) return SEANCES.easy;
  if ((feu === 'orange' || reprise) && (seance.zone ?? 0) >= 3) return SEANCES.easy;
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
