// Palette de l'app (mode sombre). Vert, orange et rouge sont réservés au feu du jour, le jaune aux objectifs.
export const C = {
  encre: '#0E0F12',
  encre2: '#1C1E24',
  encre3: '#2A2D35',
  ivoire: '#F3F1EC',
  blanc: '#FFFFFF',
  discretSombre: '#BDC0C9',
  accent: '#4353FF',
  objectif: '#FFD23F',
  vert: '#1FBF75',
  orange: '#FF7A1A',
  rouge: '#F0443A',
} as const;

// La carte : cases en relief (face du dessus + tranche plus sombre) et chemin.
export const CARTE = {
  caseAVenir: '#EEF0F5', caseAVenirTranche: '#A3A9B8',
  caseFaite: '#2A2D35', caseFaiteTranche: '#0E0F12',
  caseEnCoursTranche: '#2632B8',
  caseObjectifTranche: '#C99A12',
  caseSautee: '#8A8F9C', caseSauteeTranche: '#5B606C',
  chemin: '#F7E8C0', cheminBord: '#A9844F',
  cheminAVenir: 'rgba(255,255,255,0.85)',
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
