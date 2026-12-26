// Palette de l'app : le papier d'un dossard, l'encre de la nuit, et le bleu de Kilo.
// Vert, orange et rouge sont réservés au feu du jour, le jaune aux objectifs, le bleu à l'action principale et à Kilo.
// Les images 3D (assets/images/rendus) ont leurs propres couleurs, dans studio/.
export const C = {
  papier: '#FFFFFF', // fond des écrans et des feuilles
  craie: '#EDEEF8', // blocs, puces, boutons secondaires
  ligne: '#D9DBEC', // séparateurs, jauges vides
  nuit: '#15143A', // texte, et fonds sombres
  discret: '#55577A', // texte secondaire (lisible sur papier et sur craie)
  blanc: '#FFFFFF',
  encre: '#0E0F12', // texte posé sur le feu ou sur le jaune
  accent: '#2B3BFF',
  accentTranche: '#1722B0',
  objectif: '#FFC928',
  objectifTranche: '#C99200',
  vert: '#1FBF75',
  orange: '#FF7A1A',
  rouge: '#F0443A',
} as const;

/** Le feu du jour : fond et tranche du jeton. Texte par-dessus : C.encre. */
export const FEU = {
  vert: { fond: C.vert, tranche: '#12804D' },
  orange: { fond: C.orange, tranche: '#C2540A' },
  rouge: { fond: '#FF6A60', tranche: '#B52A22' },
} as const;

/**
 * Le ciel derrière chaque monde du parcours : la journée avance avec le plan, de l'aube à la finale de nuit.
 */
export const CIELS: readonly { fond: string }[] = [
  { fond: '#BFC6FF' }, // Le réveil
  { fond: '#FFD3DF' }, // Les haies
  { fond: '#8FD6FF' }, // Le bassin
  { fond: '#FFC6A3' }, // La salle
  { fond: '#7A4FD6' }, // Les gradins
  { fond: '#100C38' }, // La finale
];

/** Le fond des décors de séance, là où l'image s'arrête. */
export const SCENE = { force: '#BBAAFF', course: '#BFE4FF', podium: '#FF9FC0', nuages: '#F1F2FC' } as const;
