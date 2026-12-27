import type { IdSeance, Seance } from './types';

// Catalogue des séances types. Valeurs provisoires, à faire valider par un coach.
export const SEANCES: Record<IdSeance, Seance> = {
  frac: { id: 'frac', type: 'course', nom: 'Fractionné 5 × 1 000 m', dureeMin: 55, kcalParMin: 7.8, zone: 4, km: 11 },
  cotes: { id: 'cotes', type: 'course', nom: 'Côtes 8 × 2 min', dureeMin: 60, kcalParMin: 7.5, zone: 4, km: 9.5, denivele: 400 },
  tempo: { id: 'tempo', type: 'course', nom: 'Tempo 3 × 10 min', dureeMin: 55, kcalParMin: 7, zone: 3, km: 11.5 },
  easy: { id: 'easy', type: 'course', nom: 'Endurance facile', dureeMin: 40, kcalParMin: 4.5, zone: 2, km: 7.3 },
  recov: { id: 'recov', type: 'course', nom: 'Récupération', dureeMin: 20, kcalParMin: 4, zone: 1, km: 2 },
  ef45: { id: 'ef45', type: 'course', nom: 'Endurance fondamentale', dureeMin: 45, kcalParMin: 4.5, zone: 2, km: 8.2 },
  long: { id: 'long', type: 'course', nom: 'Sortie longue trail', dureeMin: 150, kcalParMin: 5.5, zone: 2, km: 21, denivele: 900 },
  rando: { id: 'rando', type: 'course', nom: 'Rando-course', dureeMin: 90, kcalParMin: 4.5, zone: 1, km: 9, denivele: 600 },
  longr: { id: 'longr', type: 'course', nom: 'Sortie longue', dureeMin: 100, kcalParMin: 5, zone: 2, km: 18 },
  bas: { id: 'bas', type: 'force', nom: 'Force bas du corps', dureeMin: 60, kcalParMin: 5 },
  haut: { id: 'haut', type: 'force', nom: 'Force haut du corps', dureeMin: 55, kcalParMin: 5 },
  complet: { id: 'complet', type: 'force', nom: 'Force corps complet', dureeMin: 50, kcalParMin: 5 },
  leger: { id: 'leger', type: 'force', nom: 'Renfo léger · gainage', dureeMin: 25, kcalParMin: 3.5 },
  hyrox: { id: 'hyrox', type: 'force', nom: 'Hyrox · ateliers', dureeMin: 60, kcalParMin: 6 },
  // Hors du plan : la première petite victoire, le jour de l'inscription.
  decouverte: { id: 'decouverte', type: 'force', nom: 'Séance découverte', dureeMin: 10, kcalParMin: 4 },
};
