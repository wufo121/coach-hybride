import type { Exercice, Geste, Profil } from './types';

// Chaque mouvement a plusieurs variantes, de la plus équipée à celle au poids du corps.
// On prend la première variante que le matériel de l'utilisateur permet.

type Variante = { nom: string; chargeKg: number; materiel: string[]; geste: Geste; consigne: string };
type Mouvement = { variantes: Variante[]; series: number; reps: number; reposSec: number; dureeSec?: number; parCote?: boolean };

const SALLE = ['salle'];
const SQUAT = 'Pieds largeur d\'épaules, dos droit. Descends les fesses vers l\'arrière, genoux dans l\'axe des pieds, puis pousse dans les talons.';
const ROUMAIN = 'Genoux à peine pliés, dos plat. Pousse les hanches vers l\'arrière et garde la charge près des jambes.';
const FENTE = 'Grand pas, buste droit. Le genou arrière frôle le sol, puis pousse dans le talon avant.';
const COUCHE = 'Omoplates serrées, pieds au sol. Descends jusqu\'à la poitrine, coudes un peu rentrés, puis pousse.';
const MILITAIRE = 'Ventre et fessiers serrés. Pousse au-dessus de la tête sans creuser le dos.';

const MOUVEMENTS: Record<string, Mouvement> = {
  squat: { series: 5, reps: 5, reposSec: 150, variantes: [
    { nom: 'Squat barre', chargeKg: 100, materiel: SALLE, geste: 'squat', consigne: SQUAT },
    { nom: 'Squat barre', chargeKg: 70, materiel: ['Barre + poids'], geste: 'squat', consigne: SQUAT },
    { nom: 'Goblet squat', chargeKg: 24, materiel: ['Kettlebell'], geste: 'gobelet', consigne: `Kettlebell contre la poitrine. ${SQUAT}` },
    { nom: 'Squat haltères', chargeKg: 40, materiel: ['Haltères'], geste: 'gobelet', consigne: SQUAT },
    { nom: 'Squat sauté', chargeKg: 0, materiel: [], geste: 'squat-libre', consigne: 'Descends contrôlé, saute, puis atterris sans bruit, genoux souples.' },
  ] },
  rdl: { series: 3, reps: 8, reposSec: 120, variantes: [
    { nom: 'Soulevé de terre roumain', chargeKg: 80, materiel: SALLE, geste: 'souleve', consigne: ROUMAIN },
    { nom: 'Soulevé de terre roumain', chargeKg: 60, materiel: ['Barre + poids'], geste: 'souleve', consigne: ROUMAIN },
    { nom: 'Soulevé roumain haltères', chargeKg: 40, materiel: ['Haltères'], geste: 'souleve', consigne: ROUMAIN },
    { nom: 'Pont fessier une jambe', chargeKg: 0, materiel: [], geste: 'pont', consigne: 'Un pied au sol, l\'autre jambe tendue. Monte les hanches sans cambrer. Change de jambe à la série suivante.' },
  ] },
  fente: { series: 3, reps: 12, reposSec: 90, variantes: [
    { nom: 'Fentes marchées', chargeKg: 40, materiel: SALLE, geste: 'fente', consigne: FENTE },
    { nom: 'Fentes marchées', chargeKg: 30, materiel: ['Haltères'], geste: 'fente', consigne: FENTE },
    { nom: 'Fentes marchées', chargeKg: 0, materiel: [], geste: 'fente', consigne: FENTE },
  ] },
  gainage: { series: 3, reps: 1, reposSec: 60, dureeSec: 45, variantes: [
    { nom: 'Gainage', chargeKg: 0, materiel: [], geste: 'planche', consigne: 'Sur les avant-bras, corps droit de la tête aux talons. Serre le ventre et les fessiers, et respire.' },
  ] },
  couche: { series: 4, reps: 6, reposSec: 150, variantes: [
    { nom: 'Développé couché', chargeKg: 75, materiel: SALLE, geste: 'couche', consigne: COUCHE },
    { nom: 'Développé couché', chargeKg: 55, materiel: ['Banc', 'Barre + poids'], geste: 'couche', consigne: COUCHE },
    { nom: 'Développé haltères', chargeKg: 28, materiel: ['Haltères'], geste: 'couche', consigne: COUCHE },
    { nom: 'Pompes', chargeKg: 0, materiel: [], geste: 'pompes', consigne: 'Corps gainé, coudes à 45 degrés. Trop dur ? Pose les genoux.' },
  ] },
  traction: { series: 4, reps: 6, reposSec: 150, variantes: [
    { nom: 'Tractions lestées', chargeKg: 10, materiel: SALLE, geste: 'traction', consigne: 'Épaules basses, tire les coudes vers les côtes. Redescends bras tendus, sans te laisser tomber.' },
    { nom: 'Tractions', chargeKg: 0, materiel: ['Barre de traction'], geste: 'traction', consigne: 'Épaules basses, tire les coudes vers les côtes. Redescends bras tendus, sans te laisser tomber.' },
    { nom: 'Rowing élastique', chargeKg: 0, materiel: ['Élastiques'], geste: 'rowing', consigne: 'Buste penché, dos plat. Tire les coudes vers l\'arrière et serre les omoplates.' },
    { nom: 'Rowing inversé sous table', chargeKg: 0, materiel: [], geste: 'traction', consigne: 'Allongé sous une table solide, corps gainé, tire la poitrine vers le bord.' },
  ] },
  pont: { series: 3, reps: 12, reposSec: 60, variantes: [
    { nom: 'Pont fessier', chargeKg: 0, materiel: [], geste: 'pont', consigne: 'Allongé, genoux pliés. Monte les hanches en serrant les fessiers, tiens une seconde en haut.' },
  ] },
  lateral: { series: 3, reps: 1, reposSec: 45, dureeSec: 30, parCote: true, variantes: [
    { nom: 'Gainage latéral', chargeKg: 0, materiel: [], geste: 'lateral', consigne: 'Coude sous l\'épaule, hanches hautes, corps aligné. Trop dur ? Plie les genoux.' },
  ] },
  mobilite: { series: 1, reps: 1, reposSec: 30, dureeSec: 300, variantes: [
    { nom: 'Mobilité hanches et chevilles', chargeKg: 0, materiel: [], geste: 'mobilite', consigne: 'Grands cercles de hanches, squat bas tenu, genou poussé au-dessus des orteils. Lentement, sans douleur.' },
  ] },
  militaire: { series: 3, reps: 8, reposSec: 120, variantes: [
    { nom: 'Développé militaire', chargeKg: 45, materiel: SALLE, geste: 'militaire', consigne: MILITAIRE },
    { nom: 'Développé militaire haltères', chargeKg: 18, materiel: ['Haltères'], geste: 'militaire', consigne: MILITAIRE },
    { nom: 'Pompes piquées', chargeKg: 0, materiel: [], geste: 'pompes', consigne: 'Fesses hautes, corps en V renversé. Descends le haut du crâne vers le sol.' },
  ] },
  // La séance découverte : sans matériel, à la portée de tout le monde.
  reveil: { series: 1, reps: 1, reposSec: 10, dureeSec: 90, variantes: [
    { nom: 'Réveil en douceur', chargeKg: 0, materiel: [], geste: 'mobilite', consigne: 'Cercles d\'épaules, puis de hanches, puis monte les genoux sur place. Sans forcer.' },
  ] },
  assis: { series: 2, reps: 10, reposSec: 45, variantes: [
    { nom: 'Squat sans charge', chargeKg: 0, materiel: [], geste: 'squat-libre', consigne: 'Comme pour t\'asseoir sur une chaise, puis remonte. Tu peux en mettre une derrière toi.' },
  ] },
  pontCourt: { series: 2, reps: 10, reposSec: 45, variantes: [
    { nom: 'Pont fessier', chargeKg: 0, materiel: [], geste: 'pont', consigne: 'Allongé, genoux pliés. Monte les hanches en serrant les fessiers, tiens une seconde en haut.' },
  ] },
  gainageCourt: { series: 2, reps: 1, reposSec: 40, dureeSec: 20, variantes: [
    { nom: 'Gainage', chargeKg: 0, materiel: [], geste: 'planche', consigne: 'Sur les avant-bras, corps droit. Trop dur ? Pose les genoux. Respire.' },
  ] },
};

/** Les séances guidées série par série. */
export type SeanceGuidee = 'bas' | 'haut' | 'complet' | 'leger' | 'decouverte';
export const estGuidee = (id: string): id is SeanceGuidee => id in CONTENU;

const CONTENU: Record<SeanceGuidee, string[]> = {
  bas: ['squat', 'rdl', 'fente', 'gainage'],
  haut: ['couche', 'traction', 'militaire', 'gainage'],
  complet: ['squat', 'couche', 'traction', 'rdl'],
  leger: ['mobilite', 'gainage', 'lateral', 'pont'],
  decouverte: ['reveil', 'assis', 'pontCourt', 'gainageCourt'],
};

/** « 45 s », « 5 min », « 30 s par côté », « 8 répétitions » : une série. */
export function texteSerie(e: Pick<Exercice, 'dureeSec' | 'parCote' | 'reps'>): string {
  if (!e.dureeSec) return `${e.reps} répétition${e.reps > 1 ? 's' : ''}`;
  return `${e.dureeSec >= 60 && e.dureeSec % 60 === 0 ? `${e.dureeSec / 60} min` : `${e.dureeSec} s`}${e.parCote ? ' par côté' : ''}`;
}

type ProfilMateriel = Pick<Profil, 'lieu' | 'materielMaison' | 'enParallele'>;

export function exercicesPour(seance: SeanceGuidee, profil: ProfilMateriel): Exercice[] {
  const maison = profil.lieu === 'Maison';
  const hypertrophie = profil.enParallele.includes('Plus de muscle');

  return CONTENU[seance].map((cle) => {
    const m = MOUVEMENTS[cle];
    const variante =
      m.variantes.find((v) => (maison ? v.materiel.every((x) => profil.materielMaison.includes(x)) : true)) ??
      m.variantes[m.variantes.length - 1];

    let { series, reps, reposSec } = m;
    let chargeKg = variante.chargeKg;
    // Objectif muscle : on passe en 4 × 10 à 80 % de la charge, arrondie à 2,5 kg.
    if (hypertrophie && !m.dureeSec && reps < 10) {
      chargeKg = Math.round((chargeKg * 0.8) / 2.5) * 2.5;
      series = 4;
      reps = 10;
      reposSec = 90;
    }
    return { nom: variante.nom, series, reps, chargeKg, reposSec, geste: variante.geste, consigne: variante.consigne, dureeSec: m.dureeSec, parCote: m.parCote };
  });
}
