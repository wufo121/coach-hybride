import { chargeDeDepart, MATERIEL_DEBUT } from './niveau';
import type { Exercice, Profil } from './types';

// Chaque mouvement a plusieurs variantes, de la plus équipée à celle au poids du corps.
// On prend la première variante que le matériel de l'utilisateur permet.

type Variante = { nom: string; chargeKg: number; materiel: string[] };
type Mouvement = { variantes: Variante[]; series: number; reps: number; reposSec: number };

const SALLE = ['salle'];
/** En salle, ces mouvements se font à la barre : jamais moins que son poids. */
const AVEC_BARRE = ['Squat barre', 'Soulevé de terre roumain', 'Développé couché', 'Développé militaire'];

const MOUVEMENTS: Record<string, Mouvement> = {
  squat: { series: 5, reps: 5, reposSec: 150, variantes: [
    { nom: 'Squat barre', chargeKg: 100, materiel: SALLE },
    { nom: 'Squat barre', chargeKg: 70, materiel: ['Barre + poids'] },
    { nom: 'Goblet squat', chargeKg: 24, materiel: ['Kettlebell'] },
    { nom: 'Squat haltères', chargeKg: 40, materiel: ['Haltères'] },
    { nom: 'Squat sauté', chargeKg: 0, materiel: [] },
  ] },
  rdl: { series: 3, reps: 8, reposSec: 120, variantes: [
    { nom: 'Soulevé de terre roumain', chargeKg: 80, materiel: SALLE },
    { nom: 'Soulevé de terre roumain', chargeKg: 60, materiel: ['Barre + poids'] },
    { nom: 'Soulevé roumain haltères', chargeKg: 40, materiel: ['Haltères'] },
    { nom: 'Pont fessier une jambe', chargeKg: 0, materiel: [] },
  ] },
  fente: { series: 3, reps: 12, reposSec: 90, variantes: [
    { nom: 'Fentes marchées', chargeKg: 40, materiel: SALLE },
    { nom: 'Fentes marchées', chargeKg: 30, materiel: ['Haltères'] },
    { nom: 'Fentes marchées', chargeKg: 0, materiel: [] },
  ] },
  gainage: { series: 3, reps: 1, reposSec: 60, variantes: [{ nom: 'Gainage 45 s', chargeKg: 0, materiel: [] }] },
  couche: { series: 4, reps: 6, reposSec: 150, variantes: [
    { nom: 'Développé couché', chargeKg: 75, materiel: SALLE },
    { nom: 'Développé couché', chargeKg: 55, materiel: ['Banc', 'Barre + poids'] },
    { nom: 'Développé haltères', chargeKg: 28, materiel: ['Haltères'] },
    { nom: 'Pompes', chargeKg: 0, materiel: [] },
  ] },
  traction: { series: 4, reps: 6, reposSec: 150, variantes: [
    { nom: 'Tractions lestées', chargeKg: 10, materiel: SALLE },
    { nom: 'Tractions', chargeKg: 0, materiel: ['Barre de traction'] },
    { nom: 'Rowing élastique', chargeKg: 0, materiel: ['Élastiques'] },
    { nom: 'Rowing inversé sous table', chargeKg: 0, materiel: [] },
  ] },
  pont: { series: 3, reps: 12, reposSec: 60, variantes: [{ nom: 'Pont fessier', chargeKg: 0, materiel: [] }] },
  lateral: { series: 3, reps: 1, reposSec: 45, variantes: [{ nom: 'Gainage latéral 30 s par côté', chargeKg: 0, materiel: [] }] },
  mobilite: { series: 1, reps: 1, reposSec: 30, variantes: [{ nom: 'Mobilité hanches et chevilles 5 min', chargeKg: 0, materiel: [] }] },
  militaire: { series: 3, reps: 8, reposSec: 120, variantes: [
    { nom: 'Développé militaire', chargeKg: 45, materiel: SALLE },
    { nom: 'Développé militaire haltères', chargeKg: 18, materiel: ['Haltères'] },
    { nom: 'Pompes piquées', chargeKg: 0, materiel: [] },
  ] },
};

/** Les séances de force guidées série par série. */
export type SeanceGuidee = 'bas' | 'haut' | 'complet' | 'leger';
export const estGuidee = (id: string): id is SeanceGuidee => id in CONTENU;

const CONTENU: Record<SeanceGuidee, string[]> = {
  bas: ['squat', 'rdl', 'fente', 'gainage'],
  haut: ['couche', 'traction', 'militaire', 'gainage'],
  complet: ['squat', 'couche', 'traction', 'rdl'],
  leger: ['mobilite', 'gainage', 'lateral', 'pont'],
};

type ProfilMateriel = Pick<Profil, 'lieu' | 'materielMaison' | 'enParallele' | 'niveau'> & Partial<Pick<Profil, 'poidsKg' | 'sexe'>>;

export function exercicesPour(seance: SeanceGuidee, profil: ProfilMateriel): Exercice[] {
  const maison = profil.lieu === 'Maison';
  // Jamais fait de musculation : ni barre ni tractions pour commencer, même en salle.
  const debute = profil.niveau?.muscu === 'Jamais';
  const materiel = maison ? profil.materielMaison.filter((x) => !debute || (x !== 'Barre + poids' && x !== 'Barre de traction')) : debute ? MATERIEL_DEBUT : null;
  const hypertrophie = profil.enParallele.includes('Plus de muscle');

  return CONTENU[seance].map((cle) => {
    const m = MOUVEMENTS[cle];
    const variante =
      m.variantes.find((v) => (materiel ? v.materiel.every((x) => materiel.includes(x)) : v.nom !== 'Tractions lestées' || profil.niveau?.muscu !== 'Un peu')) ??
      m.variantes[m.variantes.length - 1];

    let { series, reps, reposSec } = m;
    let chargeKg = chargeDeDepart(variante.chargeKg, variante.materiel.includes('Barre + poids') || (variante.materiel === SALLE && AVEC_BARRE.includes(variante.nom)), profil);
    // Objectif muscle : on passe en 4 × 10 à 80 % de la charge, arrondie à 2,5 kg.
    if (hypertrophie && reps > 1 && reps < 10) {
      chargeKg = Math.round((chargeKg * 0.8) / 2.5) * 2.5;
      series = 4;
      reps = 10;
      reposSec = 90;
    }
    return { nom: variante.nom, series, reps, chargeKg, reposSec };
  });
}
