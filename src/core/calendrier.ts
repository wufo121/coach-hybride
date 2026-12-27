import { pluriel } from './carte';
import { dateLocale, joursAvantCourse } from './plan';

// L'agenda : les mois proposés, leur grille, et une date en toutes lettres.
// Les dates sont des textes AAAA-MM-JJ dans le fuseau du téléphone (voir dateLocale).

export const JOURS_COURTS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

/** Un mois : `mois` va de 0 (janvier) à 11, comme dans Date. */
export type Mois = { annee: number; mois: number };

/** Délai minimum avant une course, et avant un objectif ajouté en route. */
export const DELAI_COURSE_JOURS = 14;
export const DELAI_OBJECTIF_JOURS = 7;
/** L'agenda va jusqu'à deux ans. */
export const MOIS_PROPOSES = 24;

/** Date dans N jours. On avance dans le calendrier, pas en heures : un changement d'heure ne décale rien. */
export const dateDansJours = (jours: number, depart: Date = new Date()): string =>
  dateLocale(new Date(depart.getFullYear(), depart.getMonth(), depart.getDate() + jours));

export const moisDe = (date: string): Mois => ({ annee: Number(date.slice(0, 4)), mois: Number(date.slice(5, 7)) - 1 });

/** Les mois à proposer, à partir de celui de `date`. */
export function moisDepuis(date: string, nombre: number = MOIS_PROPOSES): Mois[] {
  const { annee, mois } = moisDe(date);
  return Array.from({ length: nombre }, (_, i) => ({ annee: annee + Math.floor((mois + i) / 12), mois: (mois + i) % 12 }));
}

/** Les cases d'un mois, semaine commençant le lundi. `null` : case vide avant le 1er ou après le dernier jour. */
export function grilleMois({ annee, mois }: Mois): (string | null)[] {
  const vides = (new Date(annee, mois, 1).getDay() + 6) % 7;
  const jours = new Date(annee, mois + 1, 0).getDate();
  const cases: (string | null)[] = Array.from({ length: vides }, () => null);
  for (let j = 1; j <= jours; j++) cases.push(dateLocale(new Date(annee, mois, j)));
  while (cases.length % 7) cases.push(null);
  return cases;
}

/** « dimanche 18 avril 2027 » */
export function dateLisible(date: string): string {
  const { annee, mois } = moisDe(date);
  const jour = Number(date.slice(8, 10));
  return `${JOURS[new Date(annee, mois, jour).getDay()]} ${jour === 1 ? '1er' : jour} ${MOIS[mois]} ${annee}`;
}

/** « dans 16 semaines », ou en jours quand c'est tout proche. */
export function delaiLisible(date: string, aujourdhui: Date = new Date()): string {
  const jours = joursAvantCourse(date, aujourdhui);
  if (jours === 0) return "aujourd'hui";
  return jours < 14 ? `dans ${pluriel(jours, 'jour')}` : `dans ${pluriel(Math.round(jours / 7), 'semaine')}`;
}
