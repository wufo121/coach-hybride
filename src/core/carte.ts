import { planSemaine, type Etape } from './plan';
import { SEANCES } from './seances';
import type { IdSeance, Profil, Seance } from './types';

/** Nom de l'objectif course : « UTMB 140 km », mais « 10 km » et pas « 10 km 10 km ». */
export function libelleCourse(course: NonNullable<Profil['course']>): string {
  const nom = course.nom.trim() || course.type;
  return course.km && !nom.includes(`${course.km} km`) ? `${nom} ${course.km} km` : nom;
}

// La carte : une case = une séance. On avance quand on veut, sans jour imposé.
// La carte est infinie : les zones s'enchaînent, 5 cases par zone.

export const CASES_PAR_ZONE = 5;

const NOMS_ZONES = [
  'Camp de base', 'La forêt', 'Le lac', 'Le col', 'La crête', 'Les neiges',
  'La vallée', 'Les grands pins', 'Les étangs', 'Les éboulis', 'Les aiguilles', 'Le glacier',
];

/** 6 décors existent pour l'instant ; ils se répètent en attendant les nouveaux biomes. */
export const NOMBRE_DE_BIOMES = 6;

export const zoneDeLaCase = (c: number) => Math.floor(c / CASES_PAR_ZONE);
export const biomeDeLaZone = (zone: number) => zone % NOMBRE_DE_BIOMES;

export function nomZone(zone: number): string {
  const tour = Math.floor(zone / NOMS_ZONES.length);
  return NOMS_ZONES[zone % NOMS_ZONES.length] + (tour > 0 ? ` ${tour + 1}` : '');
}

type ProfilPlan = Pick<Profil, 'course' | 'seancesParSemaine' | 'enParallele'>;

/** Nombre de cases dans une semaine du plan (= jours d'entraînement choisis). */
export const casesParSemaine = (profil: ProfilPlan) => planSemaine(profil).length;

/** L'étape (1 ou 2 efforts) d'une case : la semaine type, répétée. */
export function etapeDeLaCase(profil: ProfilPlan, c: number): Etape {
  const plan = planSemaine(profil);
  return plan[c % plan.length];
}

/** Tous les efforts d'une semaine type, à plat (pour les moyennes et la démo). */
export function sequence(profil: ProfilPlan): IdSeance[] {
  return planSemaine(profil).flatMap((e) => e.efforts);
}

/** Le premier effort de la case. */
export function seanceDeLaCase(profil: ProfilPlan, c: number): Seance {
  return SEANCES[etapeDeLaCase(profil, c).efforts[0]];
}

/** « Endurance fondamentale + Force bas du corps ». */
export const nomEtape = (e: Etape) => e.efforts.map((id) => SEANCES[id].nom).join(' + ');

/** Les efforts de l'étape pas encore faits. */
export function effortsRestants(e: Etape, faits: IdSeance[]): IdSeance[] {
  const reste = [...faits];
  return e.efforts.filter((id) => {
    const i = reste.indexOf(id);
    if (i < 0) return true;
    reste.splice(i, 1);
    return false;
  });
}

/** « 1 case », « 3 cases ». */
export const pluriel = (n: number, mot: string) => `${n} ${mot}${Math.abs(n) > 1 ? 's' : ''}`;

/** Un objectif dans N jours tombe N × séances par semaine / 7 cases plus loin. */
export function casesPour(jours: number, seancesParSemaine: number): number {
  return Math.max(1, Math.round((jours * seancesParSemaine) / 7));
}

export type ObjectifCarte = {
  id: string;
  libelle: string;
  jours: number;
  caseDepart: number;
  caseCible: number;
  /** course, poids ou force : gardé pour envoyer l'objectif à un compte créé plus tard. */
  type?: string;
  /** Identifiant côté backend, une fois l'objectif synchronisé (pour pouvoir le supprimer). */
  idServeur?: number;
};

export function placerObjectif(
  libelle: string, jours: number, caseActuelle: number, seancesParSemaine: number, id = `o${Date.now()}`,
): ObjectifCarte {
  return { id, libelle, jours, caseDepart: caseActuelle, caseCible: caseActuelle + casesPour(jours, seancesParSemaine) };
}

/** Le prochain objectif devant soi, ou `null`. */
export function prochainObjectif(objectifs: ObjectifCarte[], caseActuelle: number): ObjectifCarte | null {
  return [...objectifs].filter((o) => o.caseCible >= caseActuelle).sort((a, b) => a.caseCible - b.caseCible)[0] ?? null;
}

/** Avancement vers un objectif, de 0 à 1. */
export function avancement(o: ObjectifCarte, caseActuelle: number): number {
  return Math.max(0, Math.min(1, (caseActuelle - o.caseDepart) / Math.max(1, o.caseCible - o.caseDepart)));
}
