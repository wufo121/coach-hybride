import type { CarteApi, CheckInApi, ObjectifApi, ProfilApi, SeanceApi } from '../api/client';
import {
  casesParSemaine, dateLocale, jourDeLaSemaine, lireAvatar, nouveauSuivi, RECUP, SEANCES, semaineDeLaCase,
  type Avatar, type CheckIn, type IdSeance, type ObjectifCarte, type Profil, type Suivi,
} from '../core';

// Traduit les données du backend vers l'état de l'app, et la position sur la carte dans l'autre sens.
// Fonctions pures, testées dans relecture.test.ts.

export type EntreeHistorique = { jour: string; nom: string; dureeMin: number; difficulte: number; points: number; detail: string };

/** La partie de l'état enregistrée d'un bloc par PUT /carte. */
export type EtatCarte = {
  jour: string;
  profil: Profil | null;
  caseActuelle: number;
  effortsCase: IdSeance[];
  casesSautees: number[];
  points: number;
  bilanVu: number | null;
  objectifs: ObjectifCarte[];
  suivi: Suivi;
  records: { squat: number; couche: number };
  avatar: Avatar;
};

export type EtatRelu = EtatCarte & {
  profil: Profil;
  checkin: CheckIn | null;
  faitsAujourdhui: { id: IdSeance; points: number }[];
  recupDuJour: boolean;
  historique: EntreeHistorique[];
};

export type DonneesServeur = { profil: ProfilApi; carte: CarteApi | null; objectifs: ObjectifApi[]; checkins: CheckInApi[]; seances: SeanceApi[] };

const estSeance = (id: string): id is IdSeance => Object.hasOwn(SEANCES, id);

export const jourAffiche = (d: Date) => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

export const detailCourse = (km?: number | null, denivele?: number | null) =>
  km ? `${String(km).replace('.', ',')} km${denivele ? ` · D+ ${denivele} m` : ''}` : '';

export function cartePourApi(e: EtatCarte): CarteApi {
  const { id: _, ...objectif } = e.objectifs.find((o) => o.id === 'course') ?? { id: null };
  return {
    jour: e.jour, case_actuelle: e.caseActuelle, efforts_case: e.effortsCase, cases_sautees: e.casesSautees,
    points: e.points, bilan_vu: e.bilanVu, course: e.profil?.course ?? null,
    objectif_course: 'libelle' in objectif ? objectif : null, records: e.records,
    // L'avatar voyage avec le suivi, qui est un objet libre côté serveur : pas de colonne en plus dans la base.
    suivi: { ...e.suivi, avatar: e.avatar },
  };
}

/** Un compte tout neuf a un profil vide : l'app donne toujours un prénom (« Athlète » par défaut). */
export const profilRempli = (p: ProfilApi) => p.prenom !== '';

function lireProfil(p: ProfilApi, carte: CarteApi | null): Profil {
  return {
    prenom: p.prenom, age: p.age, sexe: p.sexe as Profil['sexe'], tailleCm: p.taille_cm,
    poidsKg: p.poids_kg, poidsCibleKg: p.poids_cible_kg, seancesParSemaine: p.seances_par_semaine,
    lieu: p.lieu as Profil['lieu'], materielMaison: p.materiel_maison, zonesSensibles: p.zones_sensibles,
    enParallele: p.en_parallele as Profil['enParallele'], course: (carte?.course ?? null) as Profil['course'],
  };
}

/** Compte sans carte enregistrée : on retrouve la semaine du plan par la case, et la charge par les séances. */
function reconstruireSuivi(profil: Profil, caseActuelle: number, seances: SeanceApi[], aujourdhui: Date): Suivi {
  const suivi = nouveauSuivi(jourDeLaSemaine(aujourdhui));
  const joursAvant = (jour: string) => {
    const minuit = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate());
    return Math.round((minuit.getTime() - new Date(`${jour}T00:00:00`).getTime()) / 86_400_000);
  };
  const recentes = seances.map((s) => ({ avant: joursAvant(s.jour), points: s.points_effort })).filter((s) => s.avant >= 0 && s.avant < 35);
  const pointsParJour = Array<number>(Math.max(0, ...recentes.map((s) => s.avant)) + 1).fill(0);
  for (const s of recentes) pointsParJour[pointsParJour.length - 1 - s.avant] += s.points;
  const semaine = recentes.filter((s) => s.avant <= suivi.jourSemaine);
  return {
    ...suivi, pointsParJour, semaine: semaineDeLaCase(caseActuelle, casesParSemaine(profil)),
    pointsSemaine: semaine.reduce((a, s) => a + s.points, 0), seancesSemaine: semaine.length,
  };
}

export function versEtat({ profil: p, carte, objectifs, checkins, seances }: DonneesServeur, maintenant: Date = new Date()): EtatRelu {
  const profil = lireProfil(p, carte);
  const jour = dateLocale(maintenant);
  const caseActuelle = carte?.case_actuelle ?? p.case_actuelle;
  const { avatar, ...suivi } = (carte?.suivi ?? {}) as Partial<Suivi> & { avatar?: unknown };
  const c = checkins.find((x) => x.jour === jour);
  const duJour = seances.filter((s) => s.jour === jour).reverse(); // l'API donne la plus récente en premier
  const course = carte?.objectif_course ? [{ ...(carte.objectif_course as Omit<ObjectifCarte, 'id'>), id: 'course' }] : [];
  return {
    profil, caseActuelle,
    jour: carte?.jour ?? jour,
    effortsCase: (carte?.efforts_case ?? []).filter(estSeance),
    casesSautees: carte?.cases_sautees ?? [],
    points: carte?.points ?? seances.reduce((a, s) => a + s.points_effort, 0),
    bilanVu: carte?.bilan_vu ?? null,
    records: { squat: 0, couche: 0, ...carte?.records },
    avatar: lireAvatar(avatar),
    // Les valeurs par défaut couvrent un champ ajouté au suivi après l'enregistrement.
    suivi: carte ? { ...nouveauSuivi(jourDeLaSemaine(maintenant)), ...suivi } : reconstruireSuivi(profil, caseActuelle, seances, maintenant),
    objectifs: [...course, ...objectifs.map((o) => ({
      id: `s${o.id}`, idServeur: o.id, libelle: o.libelle, jours: o.jours, caseDepart: o.case_depart, caseCible: o.case_cible,
    }))],
    checkin: c ? {
      sommeil: c.sommeil as CheckIn['sommeil'], courbatures: c.courbatures as CheckIn['courbatures'],
      douleur: c.douleur as CheckIn['douleur'], stress: c.stress as CheckIn['stress'], zoneDouleur: c.zone_douleur ?? undefined,
    } : null,
    faitsAujourdhui: duJour.flatMap((s) => (s.seance_prevue && estSeance(s.seance_faite) ? [{ id: s.seance_faite, points: s.points_effort }] : [])),
    recupDuJour: duJour.some((s) => !s.seance_prevue && s.seance_faite === RECUP),
    historique: seances.map((s) => ({
      jour: jourAffiche(new Date(`${s.jour}T00:00:00`)), nom: estSeance(s.seance_faite) ? SEANCES[s.seance_faite].nom : s.seance_faite,
      dureeMin: s.duree_min, difficulte: s.difficulte, points: s.points_effort,
      detail: s.type === 'course' ? detailCourse(s.km, s.denivele_m) : '',
    })),
  };
}
