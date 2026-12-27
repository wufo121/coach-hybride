// Les types décrivent la forme des données. Tout le reste du moteur s'appuie dessus.

/** Réponses du check-in du matin. Chaque réponse est un indice, 0 = le mieux. */
export type CheckIn = {
  sommeil: 0 | 1 | 2; // 0 mauvais, 1 moyen, 2 bon
  courbatures: 0 | 1 | 2 | 3; // aucune, légères, marquées, fortes
  douleur: 0 | 1 | 2; // aucune, gêne, douleur
  stress: 0 | 1 | 2; // faible, moyen, élevé
  zoneDouleur?: string;
};

export type NiveauFeu = 'vert' | 'orange' | 'rouge';

export type Feu = {
  niveau: NiveauFeu;
  /** Phrase courte affichée sous le feu, ex. « Stress élevé + sommeil moyen ». */
  raison: string;
  /** Début de la phrase du coach, ex. « Nuit trop courte ». */
  cle: string;
  score: number;
};

export type TypeCourse = 'Hyrox' | '10 km' | 'Semi' | 'Marathon' | 'Trail' | 'Ultra-trail';
export type ObjectifParallele = 'Plus de muscle' | 'Prise de force' | 'Perte de gras' | 'Forme générale';
export type Lieu = 'Salle complète' | 'Maison';

/** Ce que la personne fait déjà (voir niveau.ts). */
export type Niveau = {
  course: 'Débutant' | 'Occasionnel' | 'Régulier';
  /** Kilomètres courus par semaine aujourd'hui. */
  volumeKm: number;
  /** Un chrono récent, s'il y en a un. */
  chrono: { km: number; min: number } | null;
  muscu: 'Jamais' | 'Un peu' | 'Régulièrement';
};

export type Profil = {
  prenom: string;
  age: number;
  poidsKg: number;
  tailleCm: number;
  sexe: 'Homme' | 'Femme';
  course: { type: TypeCourse; nom: string; km: number; date: string } | null;
  enParallele: ObjectifParallele[];
  poidsCibleKg: number;
  seancesParSemaine: number;
  lieu: Lieu;
  materielMaison: string[];
  zonesSensibles: string[];
  /** Absent pour un compte créé avant les questions de niveau : le plan type s'applique. */
  niveau?: Niveau;
};

export type IdSeance =
  | 'frac' | 'cotes' | 'tempo' | 'easy' | 'recov' | 'ef45' | 'long' | 'rando' | 'longr'
  | 'bas' | 'haut' | 'complet' | 'leger' | 'hyrox';

export type Seance = {
  id: IdSeance;
  type: 'course' | 'force';
  nom: string;
  dureeMin: number;
  /** Dépense estimée en kcal par minute pour 75 kg. */
  kcalParMin: number;
  /** Zone cardiaque visée, 1 à 5. Les séances de force n'en ont pas. */
  zone?: 1 | 2 | 3 | 4 | 5;
  km?: number;
  denivele?: number;
  /** Allure visée, en secondes par km (la partie rapide pour une séance de fractions). */
  allureSecKm?: number;
  /** Nombre de fractions, quand il dépend du niveau. */
  repetitions?: number;
};

export type Exercice = {
  nom: string;
  series: number;
  reps: number;
  chargeKg: number;
  reposSec: number;
};
