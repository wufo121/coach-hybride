import { sequence } from './carte';
import { seancePour } from './niveau';
import { perteDeconseillee } from './poids';
import type { Profil, Seance } from './types';

// Besoins du jour. Formule de Mifflin-St Jeor pour le métabolisme de base,
// puis la dépense de la séance. Valeurs à faire relire par un diététicien.

export type Besoins = {
  kcal: number;
  proteinesG: number;
  glucidesG: number;
  lipidesG: number;
  /** Vrai quand le plancher de sécurité a remplacé le calcul. */
  plancherAtteint: boolean;
};

type ProfilNutrition = Pick<Profil, 'poidsKg' | 'tailleCm' | 'age' | 'sexe' | 'enParallele' | 'poidsCibleKg'>;

export function besoinsDuJour(profil: ProfilNutrition, seance: Seance | null): Besoins {
  const { poidsKg, tailleCm, age, sexe } = profil;
  const base = 10 * poidsKg + 6.25 * tailleCm - 5 * age + (sexe === 'Femme' ? -161 : 5);
  const depenseSeance = seance ? (seance.dureeMin * seance.kcalParMin * poidsKg) / 75 : 0;

  const prise = profil.enParallele.includes('Plus de muscle') || profil.poidsCibleKg > poidsKg;
  const perte = (profil.enParallele.includes('Perte de gras') || profil.poidsCibleKg < poidsKg) && !perteDeconseillee(profil);

  let kcal = base * 1.4 + depenseSeance + (prise ? 150 : 0);
  let plancherAtteint = false;
  if (perte) {
    kcal -= 300;
    // Garde-fou : jamais sous 1,2 fois le métabolisme de base.
    if (kcal < base * 1.2) {
      kcal = base * 1.2;
      plancherAtteint = true;
    }
  }
  kcal = Math.round(kcal / 50) * 50;

  const proteinesG = Math.round(poidsKg * (profil.enParallele.includes('Plus de muscle') ? 2.2 : 2));
  const lipidesG = Math.floor(poidsKg * 1.1);
  const glucidesG = Math.round((kcal - proteinesG * 4 - lipidesG * 9) / 4);
  return { kcal, proteinesG, glucidesG, lipidesG, plancherAtteint };
}

/**
 * Besoins d'un jour « moyen » de la semaine, pour les jours autres qu'aujourd'hui :
 * un mélange de jours de repos et de jours de séance, selon le nombre de séances choisi.
 */
export function besoinsMoyens(profil: ProfilNutrition & Pick<Profil, 'course' | 'seancesParSemaine' | 'niveau'>): Besoins {
  const repos = besoinsDuJour(profil, null);
  const ordre = sequence(profil);
  const moyenneSeance = ordre.reduce((a, id) => a + besoinsDuJour(profil, seancePour(id, profil.niveau)).kcal, 0) / ordre.length;
  const part = Math.min(7, profil.seancesParSemaine) / 7;
  const kcal = Math.round((repos.kcal + (moyenneSeance - repos.kcal) * part) / 50) * 50;
  return { ...repos, kcal, glucidesG: Math.round((kcal - repos.proteinesG * 4 - repos.lipidesG * 9) / 4) };
}
