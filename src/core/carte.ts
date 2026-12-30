import { planSemaine, type Etape } from './plan';
import { SEANCES } from './seances';
import type { IdSeance, Profil } from './types';
import { BORNES_PAR_SEMAINE } from './voyage';

/** Nom de l'objectif course : « UTMB 140 km », mais « 10 km » et pas « 10 km 10 km ». */
export function libelleCourse(course: NonNullable<Profil['course']>): string {
  const nom = course.nom.trim() || course.type;
  return course.km && !nom.includes(`${course.km} km`) ? `${nom} ${course.km} km` : nom;
}

// Le plan : la semaine type, répétée. On fait ses étapes quand on veut, sans jour imposé.
// La route, les ravitos et les décors : voir voyage.ts.

type ProfilPlan = Pick<Profil, 'course' | 'seancesParSemaine' | 'enParallele' | 'niveau'>;

/** Nombre d'étapes dans une semaine du plan (= jours d'entraînement choisis). */
export const etapesParSemaine = (profil: ProfilPlan) => planSemaine(profil).length;

/** L'étape numéro `i` du plan (1 ou 2 efforts) : la semaine type, répétée. */
export function etapeDuPlan(profil: ProfilPlan, i: number): Etape {
  const plan = planSemaine(profil);
  return plan[i % plan.length];
}

/** Tous les efforts d'une semaine type, à plat (pour les moyennes et la démo). */
export function sequence(profil: ProfilPlan): IdSeance[] {
  return planSemaine(profil).flatMap((e) => e.efforts);
}

/** Nombre de séances d'une semaine type (un jour double en compte 2). */
export const effortsParSemaine = (profil: ProfilPlan) => sequence(profil).length;

/** La borne qui correspond à une étape du plan : sert à convertir une progression enregistrée du temps des cases. */
export function borneDeLEtape(profil: ProfilPlan, i: number, effortsFaits = 0): number {
  const plan = planSemaine(profil);
  const avant = plan.slice(0, i % plan.length).reduce((a, e) => a + e.efforts.length, 0) + effortsFaits;
  return Math.round((Math.floor(i / plan.length) + avant / effortsParSemaine(profil)) * BORNES_PAR_SEMAINE);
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

/** « 1 séance », « 3 séances ». */
export const pluriel = (n: number, mot: string) => `${n} ${mot}${Math.abs(n) > 1 ? 's' : ''}`;

export type ObjectifCarte = {
  id: string;
  libelle: string;
  jours: number;
  /** Où on était en le choisissant, et où se trouve sa ville-étape. */
  borneDepart: number;
  borneCible: number;
  /** course, poids ou force : gardé pour envoyer l'objectif à un compte créé plus tard. */
  type?: string;
  /** Identifiant côté backend, une fois l'objectif synchronisé (pour pouvoir le supprimer). */
  idServeur?: number;
};

/** La ville-étape est à 100 bornes par semaine, à partir d'où on est : le nombre de séances choisi n'y change rien. */
export function placerObjectif(libelle: string, jours: number, bornes: number, id = `o${Date.now()}`): ObjectifCarte {
  return { id, libelle, jours, borneDepart: bornes, borneCible: Math.round(bornes + Math.max(1, jours / 7) * BORNES_PAR_SEMAINE) };
}

/** Le prochain objectif devant soi, ou `null`. */
export function prochainObjectif(objectifs: ObjectifCarte[], bornes: number): ObjectifCarte | null {
  return objectifs.filter((o) => o.borneCible > bornes).sort((a, b) => a.borneCible - b.borneCible)[0] ?? null;
}

/** Avancement vers un objectif, de 0 à 1. */
export function avancement(o: ObjectifCarte, bornes: number): number {
  return Math.max(0, Math.min(1, (bornes - o.borneDepart) / Math.max(1, o.borneCible - o.borneDepart)));
}
