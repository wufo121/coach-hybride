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
  /** Début de la phrase du coach, ex. « Sommeil moyen et courbatures marquées ». */
  cle: string;
  score: number;
};

export type TypeCourse = 'Hyrox' | '10 km' | 'Semi' | 'Marathon' | 'Trail' | 'Ultra-trail';
export type ObjectifParallele = 'Plus de muscle' | 'Prise de force' | 'Perte de gras' | 'Forme générale';
export type Lieu = 'Salle complète' | 'Maison';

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
};

export type IdSeance =
  | 'frac' | 'cotes' | 'tempo' | 'easy' | 'recov' | 'ef45' | 'long' | 'rando' | 'longr'
  | 'bas' | 'haut' | 'complet' | 'leger' | 'hyrox' | 'decouverte';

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
};

/** Le mouvement que l'avatar montre pendant l'exercice (dessiné dans components/ui/avatar/gestes.ts). */
export type Geste =
  | 'squat' | 'squat-libre' | 'gobelet' | 'fente' | 'souleve' | 'pont' | 'planche' | 'lateral' | 'mobilite'
  | 'couche' | 'pompes' | 'traction' | 'rowing' | 'militaire' | 'ski' | 'rameur' | 'pousser' | 'burpee' | 'porter' | 'lancer' | 'sauts' | 'course';

export type Exercice = {
  nom: string;
  series: number;
  /** 1 pour un exercice au temps. */
  reps: number;
  chargeKg: number;
  reposSec: number;
  geste: Geste;
  /** Comment bien le faire, en une ou deux phrases. */
  consigne: string;
  /** Exercice au temps (gainage, mobilité) : la durée d'une série, pour chaque côté si `parCote`. */
  dureeSec?: number;
  parCote?: boolean;
};
