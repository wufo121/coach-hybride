import { PENTE_ROULANTE, penteCourse, seancePour } from './denivele';
import type { Avancee } from './progression';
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
const LONGUES: IdSeance[] = ['long', 'longr'];
/** À quel point une course fatigue (1 : dure, 0 : tranquille). */
const DURETE: Partial<Record<IdSeance, number>> = { frac: 1, cotes: 1, long: 1, longr: 1, tempo: 0.5, rando: 0.5 };
/** En dessous de ce volume (km par semaine), pas encore de séances rapides. */
const KM_POUR_LA_VITESSE = 15;
const AVEC_JAMBES: IdSeance[] = ['bas', 'complet', 'complet2', 'hyrox'];

/**
 * Les renfos, du plus important au moins important. Travailler chaque muscle deux fois par semaine vaut mieux qu'une :
 * avec 2 ou 3 renfos, on fait le corps complet deux fois ; à 4, on alterne bas et haut.
 */
function renfos(fam: Famille, muscle: boolean, jours: number): IdSeance[] {
  if (fam === 'hyrox') return muscle ? ['hyrox', 'complet', 'haut', 'complet2'] : ['hyrox', 'complet', 'haut'];
  if (fam === 'sans-course' && muscle && jours >= 4) return ['bas', 'haut', 'bas', 'haut'];
  return muscle || fam === 'sans-course' ? ['complet', 'complet2', 'haut'] : ['complet', 'complet2'];
}

/** La fatigue mal placée d'une semaine : plus c'est bas, mieux c'est. Le dernier jour est suivi du premier de la semaine d'après. */
function cout(courses: (IdSeance | null)[], forces: (IdSeance | null)[]): number {
  const n = courses.length;
  const dur = (i: number) => DURETE[courses[i % n]!] ?? 0;
  const longue = (i: number) => (LONGUES.includes(courses[i % n]!) ? 1 : 0);
  const jambes = (i: number) => (AVEC_JAMBES.includes(forces[i % n]!) ? 1 : 0);
  const haut = (i: number) => (forces[i % n] === 'haut' ? 1 : 0);
  let c = 0;
  for (let i = 0; i < n; i++) {
    // Jusqu'à 3 jours d'entraînement, il y a la place pour du repos entre deux ; à moins de 7, entre deux semaines.
    const lien = i + 1 < n ? (n <= 3 ? 0.4 : 1) : n === 7 ? 1 : n > 1 ? 0.3 : 0;
    c += lien * (6 * dur(i) * dur(i + 1) + 14 * jambes(i) * dur(i + 1) ** 2 + 8 * jambes(i) * jambes(i + 1) + 4 * haut(i) * haut(i + 1) + 4 * longue(i) * jambes(i + 1));
    if (n > 3 && i + 2 < n) c += 3 * jambes(i) * dur(i + 2);
    // Le même jour : possible, mais mieux avec une course facile, et jamais avec la sortie longue si on peut l'éviter.
    if (courses[i] && forces[i]) c += 1 + jambes(i) + (6 * dur(i)) + 14 * longue(i);
    c += 2 * longue(i) * (n - 1 - i); // la sortie longue plutôt en fin de semaine
  }
  return c;
}

/** Essaie toutes les façons de ranger les efforts dans les jours, et garde la moins fatigante. */
function ranger(courses: IdSeance[], forces: IdSeance[], jours: number): Etape[] {
  const c: (IdSeance | null)[] = Array(jours).fill(null);
  const f: (IdSeance | null)[] = Array(jours).fill(null);
  let mieux = Infinity;
  let plan: Etape[] = [];
  const poser = (k: number) => {
    if (k === courses.length + forces.length) {
      const total = cout(c, f);
      if (total < mieux - 1e-9) {
        mieux = total;
        plan = c.map((x, i) => ({ efforts: [x, f[i]].filter((y): y is IdSeance => y !== null) }));
      }
      return;
    }
    const surCourse = k < courses.length;
    const ligne = surCourse ? c : f;
    const vides = surCourse ? 0 : c.filter((x, i) => !x && !f[i]).length;
    for (let i = 0; i < jours; i++) {
      // Chaque jour reçoit au moins un effort : s'il reste juste assez de renfos, ils vont dans les jours vides.
      if (ligne[i] || (!surCourse && c[i] && vides >= courses.length + forces.length - k)) continue;
      ligne[i] = surCourse ? courses[k] : forces[k - courses.length];
      poser(k + 1);
      ligne[i] = null;
    }
  };
  poser(0);
  return plan;
}

const dejaRanges = new Map<string, Etape[]>();

/**
 * Plan d'une semaine type.
 * - Courses selon l'objectif (et le dénivelé en trail), renfo selon les objectifs en parallèle (2 séances, 3 si muscle ou force).
 * - Autant d'étapes que de jours d'entraînement choisis. S'il y a plus d'efforts que de jours, un renfo rejoint une course :
 *   l'étape devient double, la course d'abord.
 * - Ordre : les jambes loin des courses dures, jamais deux courses dures de suite, la sortie longue en fin de semaine.
 * La taille des séances, elle, change chaque semaine : voir progression.ts.
 */
export function planSemaine(profil: Pick<Profil, 'course' | 'seancesParSemaine' | 'enParallele' | 'niveau'>): Etape[] {
  const jours = Math.max(1, Math.min(7, profil.seancesParSemaine));
  const fam = famille(profil);
  const forces = renfos(fam, profil.enParallele.some((o) => o === 'Plus de muscle' || o === 'Prise de force'), jours).slice(0, jours);

  // Pas plus de 1,5 effort par jour en moyenne : on retire d'abord les courses les moins importantes, puis un renfo.
  const pente = penteCourse(profil.course);
  const courses = [...(pente !== null && pente < PENTE_ROULANTE ? TRAIL_ROULANT : COURSES[fam])];
  // Qui court peu fait d'abord de l'endurance : ni fractionné, ni côtes, ni tempo.
  if (profil.niveau && profil.niveau.kmSemaine < KM_POUR_LA_VITESSE) {
    courses.splice(0, courses.length, ...courses.filter((id) => id === 'ef45' || LONGUES.includes(id)), 'easy');
  }
  const max = jours + Math.ceil(jours / 2);
  // La sortie longue garde son jour pour elle : pas plus de renfos que de jours restants.
  if (jours > 1) while (forces.length > jours - 1 && courses.some((id) => LONGUES.includes(id))) forces.pop();
  while (courses.length + forces.length > max && courses.length > 1) courses.pop();
  while (courses.length + forces.length > max && forces.length > 1) forces.pop();
  // Plus de jours que d'efforts : on complète par de l'endurance facile.
  while (courses.length + forces.length < jours) courses.push('easy');

  // Le rangement est toujours le même pour les mêmes efforts : on ne le calcule qu'une fois.
  const cle = [jours, ...courses, ...forces].join();
  let plan = dejaRanges.get(cle);
  if (!plan) dejaRanges.set(cle, (plan = ranger(courses, forces, jours)));
  return plan;
}

/**
 * Adapte un effort prévu au feu du jour.
 * Vert : on garde. Orange : une course dure devient une course facile, un renfo devient un renfo léger.
 * Rouge : récupération (course) ou gainage et mobilité (renfo).
 * `course` et `avancee` : la course préparée, la semaine du plan et le niveau, qui donnent la taille des sorties.
 */
export function adapterSeance(prevue: IdSeance | null, feu: NiveauFeu, course: Profil['course'] = null, avancee: Avancee = { semaine: 0 }): Seance | null {
  if (!prevue) return null;
  const seance = seancePour(prevue, course, avancee);
  const force = seance.type === 'force';
  if (feu === 'rouge') return force ? SEANCES.leger : SEANCES.recov;
  if (feu === 'orange' && force) return SEANCES.leger;
  if (feu === 'orange' && (seance.zone ?? 0) >= 3) return seancePour('easy', course, avancee);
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
