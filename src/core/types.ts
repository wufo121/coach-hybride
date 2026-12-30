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

/** Ce que la personne fait déjà. `squatKg` et `coucheKg` : la charge qu'elle tient pour 5 répétitions, si elle la connaît. */
export type Niveau = {
  kmSemaine: number;
  muscu: 'Jamais' | 'Un peu' | 'Régulièrement';
  squatKg?: number;
  coucheKg?: number;
  /** Semaine du plan où les km ont été donnés : la montée repart de là. */
  depuis?: number;
};

export type Profil = {
  prenom: string;
  age: number;
  poidsKg: number;
  tailleCm: number;
  sexe: 'Homme' | 'Femme';
  course: { type: TypeCourse; nom: string; km: number; date: string; /** Montée totale en mètres (trail). Absente pour les comptes d'avant. */ denivele?: number } | null;
  enParallele: ObjectifParallele[];
  poidsCibleKg: number;
  seancesParSemaine: number;
  lieu: Lieu;
  materielMaison: string[];
  zonesSensibles: string[];
  /** Absent pour les comptes d'avant. */
  niveau?: Niveau;
};

export type IdSeance =
  | 'frac' | 'cotes' | 'tempo' | 'easy' | 'recov' | 'ef45' | 'long' | 'rando' | 'longr'
  | 'bas' | 'haut' | 'complet' | 'complet2' | 'leger' | 'hyrox';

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
  /** Nombre de répétitions d'une séance de qualité (fractionné, côtes, tempo). */
  fois?: number;
};

export type Exercice = {
  nom: string;
  series: number;
  reps: number;
  chargeKg: number;
  reposSec: number;
  /** Répétitions qu'on doit encore pouvoir faire à la fin de la série. */
  reserve?: number;
  /** Vrai tant qu'on ne connaît pas son niveau sur cet exercice : la charge est une première idée, à régler. */
  aCaler?: boolean;
};
