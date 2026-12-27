import { suivreDouleur, type SuiviDouleur } from './douleur';
import { ratioCharge } from './effort';
import type { CheckIn, IdSeance } from './types';

// Le fil des jours : série de check-ins, effort de la semaine, charge des dernières semaines.
// Tout passe par ces fonctions pures ; le store ne fait que les appeler.

export type Suivi = {
  /** 0 = lundi … 6 = dimanche. */
  jourSemaine: number;
  /** Semaine du calendrier en cours (affichage). Ici, « points » veut dire charge : minutes × difficulté (voir effort.ts). */
  pointsSemaine: number;
  seancesSemaine: number;
  /** Total de chaque semaine terminée, la plus récente à la fin (graphique). */
  chargesPassees: number[];
  /** Points de chaque jour, aujourd'hui à la fin (calcul du ratio sur 7 jours glissants). */
  pointsParJour: number[];
  serieJours: number;
  /** Vrai dès qu'un check-in a été validé aujourd'hui. */
  checkinDuJour: boolean;
  /** Semaines commencées depuis le début du plan (0 = la première) : le bilan ne s'affiche qu'une fois par semaine. */
  semaine: number;
  /** Étapes du plan finies cette semaine, et celles des semaines passées (bilan du dimanche, voir aleas.ts). */
  etapesSemaine: number;
  etapesPassees: number[];
  /** Séances sautées cette semaine : elles comptent dans le plafond de la semaine (rythme.ts). */
  sauteesSemaine: number;
  /** Jours de pause restants (malade, blessé, voyage) : le plan et la série sont gelés. */
  pause: number;
  /** Jours de reprise restants après une pause : séances allégées. */
  reprise: number;
  /** La douleur suivie, telle qu'elle était ce matin, puis après le check-in du jour (voir douleur.ts). */
  douleur: SuiviDouleur | null;
  douleurDuJour: SuiviDouleur | null;
  /** Jours passés sans check-in. `null` tant qu'il n'y en a jamais eu : on ne dit pas « te revoir » à un nouveau. */
  absence: number | null;
  /** Ce qui a été fait ou sauté cette semaine, dans l'ordre (vue semaine). */
  journal: SeanceNotee[];
  /** Heure du rappel quotidien, 'non' s'il a été refusé, `null` si on n'a pas encore demandé. */
  rappel: number | 'non' | null;
};

export type SeanceNotee = { id: IdSeance; jour: number; etat: 'faite' | 'sautee' | 'recup' };

export const SEMAINES_GARDEES = 8;
const JOURS_GARDES = 35; // 7 jours + 4 semaines de référence

export const jourDeLaSemaine = (d: Date = new Date()) => (d.getDay() + 6) % 7;

export function nouveauSuivi(jourSemaine: number = jourDeLaSemaine()): Suivi {
  return { jourSemaine, pointsSemaine: 0, seancesSemaine: 0, chargesPassees: [], pointsParJour: [0], serieJours: 0, checkinDuJour: false, semaine: 0,
    etapesSemaine: 0, etapesPassees: [], sauteesSemaine: 0, pause: 0, reprise: 0,
    douleur: null, douleurDuJour: null, absence: null, journal: [], rappel: null };
}

/** À partir de combien de jours sans check-in on dit « content de te revoir » et on reprend doucement. */
export const JOURS_ABSENCE = 3;
export const estDeRetour = (s: Suivi) => s.pause === 0 && (s.absence ?? 0) >= JOURS_ABSENCE;
/** La reprise après une absence : 3 jours allégés, ou une semaine si on est parti 7 jours ou plus. */
const repriseApres = (absence: number, joursReprise: number) => (absence >= 7 ? joursReprise : 3);

/** Refaire le check-in le même jour ne rallonge pas la série. Au retour d'une absence, les séances sont allégées quelques jours. */
export function apresCheckIn(s: Suivi, c?: CheckIn, joursReprise = 7): Suivi {
  const suivi = c ? { ...s, douleurDuJour: suivreDouleur(s.douleur, c) } : s;
  if (s.checkinDuJour) return suivi;
  const reprise = estDeRetour(s) ? Math.max(s.reprise, repriseApres(s.absence ?? 0, joursReprise)) : s.reprise;
  return { ...suivi, checkinDuJour: true, serieJours: s.serieJours + 1, absence: 0, reprise };
}

/** Ajoute la charge d'une séance. `compte` : faux pour une séance en plus du plan (découverte). */
export function apresSeance(s: Suivi, points: number, compte = true): Suivi {
  const pointsParJour = [...s.pointsParJour];
  pointsParJour[pointsParJour.length - 1] += points;
  return { ...s, pointsSemaine: s.pointsSemaine + points, seancesSemaine: s.seancesSemaine + (compte ? 1 : 0), pointsParJour };
}

export const noter = (s: Suivi, id: IdSeance, etat: SeanceNotee['etat']): Suivi => ({ ...s, journal: [...s.journal, { id, jour: s.jourSemaine, etat }] });

export const apresEtape = (s: Suivi): Suivi => ({ ...s, etapesSemaine: s.etapesSemaine + 1 });

/** Des séances sautées : pas de points, pas de route. */
export const apresSaut = (s: Suivi, seances: number): Suivi => ({ ...s, sauteesSemaine: s.sauteesSemaine + seances });

/** Met le plan en pause pour quelques jours. */
export const commencerPause = (s: Suivi, jours: number): Suivi => ({ ...s, pause: Math.max(1, jours), reprise: 0 });

/** Reprendre avant la fin de la pause : la semaine de reprise commence. */
export const reprendre = (s: Suivi, joursReprise = 7): Suivi => ({ ...s, pause: 0, reprise: joursReprise });

/**
 * Passe au lendemain. Un jour sans check-in casse la série (sauf en pause) ; le dimanche soir, la semaine est archivée.
 * En pause, le plan est gelé : la semaine du plan n'avance pas et ne compte pas dans le bilan.
 */
export function lendemain(s: Suivi, joursReprise = 7): Suivi {
  const enPause = s.pause > 0;
  const douleur = s.checkinDuJour ? s.douleurDuJour : s.douleur;
  const base = {
    ...s,
    serieJours: s.checkinDuJour || enPause ? s.serieJours : 0,
    checkinDuJour: false,
    douleur: douleur && { ...douleur, jours: douleur.jours + 1 },
    douleurDuJour: null,
    absence: s.checkinDuJour ? 0 : enPause || s.absence === null ? s.absence : s.absence + 1,
    pointsParJour: [...s.pointsParJour, 0].slice(-JOURS_GARDES),
    pause: Math.max(0, s.pause - 1),
    reprise: s.pause === 1 ? joursReprise : Math.max(0, s.reprise - 1),
  };
  if (s.jourSemaine < 6) return { ...base, jourSemaine: s.jourSemaine + 1 };
  return {
    ...base, jourSemaine: 0, pointsSemaine: 0, seancesSemaine: 0, etapesSemaine: 0, sauteesSemaine: 0, journal: [],
    semaine: enPause ? s.semaine : s.semaine + 1,
    etapesPassees: enPause ? s.etapesPassees : [...s.etapesPassees, s.etapesSemaine].slice(-SEMAINES_GARDEES),
    chargesPassees: [...s.chargesPassees, s.pointsSemaine].slice(-SEMAINES_GARDEES),
  };
}

/** Nombre de jours entre une date AAAA-MM-JJ et aujourd'hui, à l'heure du téléphone. Jamais négatif (horloge reculée, voyage). */
export function joursEcoules(depuis: string, aujourdhui: Date = new Date()): number {
  const debut = new Date(`${depuis}T00:00:00`);
  const fin = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate());
  // L'arrondi absorbe les jours de 23 h et 25 h (changements d'heure).
  return Math.max(0, Math.round((fin.getTime() - debut.getTime()) / 86_400_000));
}

/** Applique `lendemain` pour chaque jour écoulé (0 : rien ne change). */
export function avancerJours(s: Suivi, jours: number, joursReprise = 7): Suivi {
  let suivi = s;
  for (let i = 0; i < jours; i++) suivi = lendemain(suivi, joursReprise);
  return suivi;
}

/**
 * Ratio des 7 derniers jours sur la moyenne des 4 semaines d'avant (mêmes règles que le backend).
 * `null` tant qu'aucune semaine complète d'historique n'existe : on ne peut rien conclure.
 */
export function ratioDuSuivi(s: Suivi): number | null {
  const jours = s.pointsParJour;
  if (jours.length < 14) return null;
  const somme = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const aigue = somme(jours.slice(-7));
  const semaines: number[] = [];
  for (let fin = jours.length - 7; fin - 7 >= 0 && semaines.length < 4; fin -= 7) semaines.push(somme(jours.slice(fin - 7, fin)));
  const connues = semaines.filter((c) => c > 0);
  return ratioCharge(aigue, connues);
}
