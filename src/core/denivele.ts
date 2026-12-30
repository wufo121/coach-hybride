import { volumeCourse, type Avancee } from './progression';
import { SEANCES } from './seances';
import type { IdSeance, Profil, Seance } from './types';

// Le dénivelé compte autant que la distance en trail. On raisonne en « km-effort » : des km de plat qui coûtent pareil.
// Plus la sortie est longue, plus monter coûte cher : 100 m valent environ 450 m de plat sur 10 km, 750 m sur 50 km.
// Mesuré à fréquence cardiaque égale sur 152 969 sorties de 2 243 coureurs (rapport « Modèle de plans sportifs »).
// La part de pente à l'entraînement et les seuils sont provisoires, à faire valider par un coach.

type Course = Profil['course'];

/** Ce que coûtent 100 m de montée, en km de plat. `pente` : mètres de montée par km. */
export function coutMontee(km: number, pente: number): number {
  const cout = 0.504 + 0.183 * Math.log(Math.max(3, km) / 10) - (0.231 * Math.min(80, pente)) / 100;
  return Math.min(1, Math.max(0.3, cout));
}

export const kmEffort = (km: number, denivele: number): number => (km > 0 ? km + (denivele / 100) * coutMontee(km, denivele / km) : 0);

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

/** Les courses faciles suivent la progression de la semaine. Le fractionné, les côtes et le tempo ne dépendent que du niveau de départ. */
const PROGRESSIVES: IdSeance[] = ['easy', 'ef45', 'rando', 'long', 'longr'];
/** Sur route, inutile d'allonger la sortie longue plus loin quand la course est courte (km). */
const LONGUE_MAX: Partial<Record<NonNullable<Course>['type'], number>> = { '10 km': 12, Semi: 18 };

/** Le plus long qu'on fait à l'entraînement, en km-effort. */
function effortMax(id: IdSeance, course: Course): number {
  if (!course) return Infinity;
  if (id === 'long') return 0.8 * kmEffort(course.km, course.denivele ?? 0) || Infinity;
  return (id === 'longr' && LONGUE_MAX[course.type]) || Infinity;
}

/** Ce que vaut une répétition des séances de qualité. */
const REPETITION: Partial<Record<IdSeance, { min: number; km: number; denivele?: number }>> = {
  frac: { min: 6, km: 1.2 }, cotes: { min: 4, km: 0.6, denivele: 50 }, tempo: { min: 13, km: 2.6 },
};
/** Moins de répétitions quand on court peu : 2 au moins, jamais plus que le catalogue. */
function qualite(seance: Seance, volume: number): Seance {
  const r = REPETITION[seance.id];
  if (!r || !seance.fois || !seance.km) return seance;
  const fois = Math.max(2, Math.round(seance.fois * Math.min(1, volume)));
  const enMoins = seance.fois - fois;
  if (!enMoins) return seance;
  return {
    ...seance, fois, nom: seance.nom.replace(`${seance.fois} ×`, `${fois} ×`),
    dureeMin: Math.round((seance.dureeMin - enMoins * r.min) / 5) * 5, km: Math.round((seance.km - enMoins * r.km) * 2) / 2,
    denivele: seance.denivele && seance.denivele - enMoins * (r.denivele ?? 0),
  };
}

/** En dessous, une sortie ne vaut pas le déplacement. */
const DUREE_MIN = 20;

/**
 * La séance du catalogue, à la bonne taille pour cette semaine, cette course et le niveau de départ.
 * En trail, la sortie longue et la rando prennent la pente de la course : même effort au total,
 * donc moins de km quand ça monte plus.
 */
export function seancePour(id: IdSeance, course: Course, { semaine, volume: depart = 1, depuis }: Avancee = { semaine: 0 }, aujourdhui: Date = new Date()): Seance {
  const seance = SEANCES[id];
  if (!seance.km || !PROGRESSIVES.includes(id)) return qualite(seance, depart);
  const jours = course ? joursAvant(course.date, aujourdhui) : null;
  const base = kmEffort(seance.km, seance.denivele ?? 0);
  const plafond = effortMax(id, course);
  const volume = volumeCourse(semaine, jours, depuis);
  const effort = Math.max((base * DUREE_MIN) / seance.dureeMin, Math.min(base * depart * volume, plafond * Math.min(1, volume)));
  const pente = penteCourse(course);
  const adaptee = pente !== null && jours !== null && (id === 'long' || id === 'rando');
  if (!adaptee && Math.abs(effort / base - 1) < 0.001) return seance;
  const visee = adaptee ? Math.min(PENTE_MAX, pente) * partDePente(jours) : (seance.denivele ?? 0) / seance.km;
  // Le coût de la montée dépend de la distance qu'on cherche : quelques allers-retours suffisent.
  let km = seance.km;
  for (let i = 0; i < 6; i++) km = effort / (1 + (visee / 100) * coutMontee(km, visee));
  return {
    ...seance, km: Math.round(km * 2) / 2, denivele: Math.round((km * visee) / 50) * 50 || undefined,
    dureeMin: Math.round((seance.dureeMin * effort) / base / 5) * 5,
  };
}

const suite = (max: number, pas: number) => Array.from({ length: Math.floor(max / pas) + 1 }, (_, i) => i * pas);
/** Les dénivelés proposés pour une distance : jusqu'à 100 m par km. */
export const denivelesTrail = (km: number): number[] => suite(km * 100, km > 90 ? 250 : 100);
/** Là où la liste s'ouvre (35 m par km), jamais choisi d'avance. */
export function repereDenivele(km: number): number {
  return denivelesTrail(km).reduce((a, b) => (Math.abs(b - km * 35) < Math.abs(a - km * 35) ? b : a), 0);
}
