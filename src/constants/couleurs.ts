// Palette de l'app : claire, comme le sentier en plein jour.
// Vert, orange et rouge sont réservés au feu du jour, le jaune aux objectifs, le bleu à l'action principale et à Kilo.
export const C = {
  papier: '#FFFFFF', // fond des écrans et des feuilles
  mousse: '#E9F0E4', // blocs, puces, boutons secondaires
  ligne: '#D5E0D0', // séparateurs, jauges vides
  foret: '#12291F', // texte, et fonds sombres
  discret: '#4C6156', // texte secondaire (lisible sur papier et sur mousse)
  blanc: '#FFFFFF',
  encre: '#0E0F12', // texte posé sur le feu ou sur le jaune
  accent: '#4353FF',
  objectif: '#FFD23F',
  vert: '#1FBF75',
  orange: '#FF7A1A',
  rouge: '#F0443A',
  ciel: '#BFE3F2',
} as const;

/** Le feu du jour : fond et tranche du jeton. Texte par-dessus : C.encre. */
export const FEU = {
  vert: { fond: C.vert, tranche: '#12804D' },
  orange: { fond: C.orange, tranche: '#C2540A' },
  rouge: { fond: '#FF6A60', tranche: '#B52A22' },
} as const;

/** Les scènes dessinées (séance, fin de séance, montagne des rangs). */
export const SCENE = {
  montLoin: '#A5D0E2', montPres: '#86BCD2', colline: '#A9CFA0', herbe: '#CDE3A1',
  pente: '#2E7A4F', penteOmbre: '#1F5F3D', neige: '#FFFFFF', neigeOmbre: '#DCE9F2',
} as const;

// La carte : cases en relief (face du dessus + tranche plus sombre) et chemin.
export const CARTE = {
  caseAVenir: '#FFFFFF', caseAVenirTranche: '#A9B8A4',
  caseFaite: '#1D3B2E', caseFaiteTranche: '#0B1C14',
  caseEnCoursTranche: '#2632B8',
  caseObjectifTranche: '#C99A12',
  caseSautee: '#8A8F9C', caseSauteeTranche: '#5B606C',
  chemin: '#F4E6C2', cheminBord: '#8F6E42', cheminOrniere: '#DDC796',
  bois: '#A9743F', boisClair: '#C68F55', boisSombre: '#6B4527', lanterne: '#FFC74A',
  ombre: 'rgba(20,30,20,0.22)',
} as const;

// Les rangs (Sentier → Glacier, puis Légende) : [couleur, ombre]. Pas de vert/orange/rouge (feu) ni de jaune (objectifs).
export const RANGS: readonly (readonly [string, string])[] = [
  ['#B07A4A', '#7A5230'], // Sentier
  ['#2F8F9A', '#1E6068'], // Forêt
  ['#A9B4C2', '#717C8C'], // Col
  ['#8E7CF0', '#5E4FB8'], // Crête
  ['#4F7BFF', '#2E4FC0'], // Sommet
  ['#7FD6F5', '#3F9CC0'], // Glacier
  ['#FF5FA2', '#B8326C'], // Légende
];
