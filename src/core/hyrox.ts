import type { Format } from './aleas';
import type { Geste, Profil } from './types';

// La séance Hyrox : 8 tours « course + atelier », comme le jour de la course, mais avec la moitié des distances.
// Poids officiels de la catégorie Open, traîneau compris : redbull.com/gb-en/hyrox-weights-overview (saison 2026).
// L'entraînement se fait à 75 % de ces poids. Dosage provisoire, à faire valider par un coach.

export type Quantite = { metres: number } | { reps: number } | { sec: number };

export type PasHyrox = {
  type: 'echauffement' | 'course' | 'atelier' | 'retour';
  nom: string;
  quantite: Quantite;
  /** Charge en kg, et combien on en porte (2 : une par main). */
  chargeKg?: number;
  parMain?: boolean;
  /** Le poids le jour de la course. */
  chargeCourseKg?: number;
  consigne: string;
  geste: Geste;
};

type Variante = { nom: string; quantite: Quantite; materiel: string[]; geste: Geste; consigne: string; charge?: [femme: number, homme: number]; arrondi?: number; part?: number; parMain?: boolean };

const SALLE = ['salle'];
const FACTEUR = 0.75;
const HALTERES = { charge: [8, 12] as [number, number], arrondi: 1, part: 1, parMain: true };

/** Les 8 ateliers, dans l'ordre officiel. Pour chacun : la version salle, puis celles qui marchent à la maison. */
const ATELIERS: Variante[][] = [
  [
    { nom: 'SkiErg', quantite: { metres: 500 }, materiel: SALLE, geste: 'ski', consigne: 'Tire avec le dos et le ventre, bras presque tendus. Plie les hanches, pas seulement les genoux.' },
    { nom: 'Tirage élastique vers le bas', quantite: { reps: 40 }, materiel: ['Élastiques'], geste: 'ski', consigne: 'Accroche l\'élastique en hauteur. Bras presque tendus, descends les mains jusqu\'aux cuisses.' },
    { nom: 'Montées de genoux au sol', quantite: { reps: 40 }, materiel: [], geste: 'planche', consigne: 'En appui sur les mains, ramène un genou puis l\'autre. Le bassin ne monte pas.' },
  ],
  [
    { nom: 'Traîneau poussé', quantite: { metres: 25 }, materiel: SALLE, geste: 'pousser', charge: [102, 152], arrondi: 5, consigne: 'Bras tendus, corps penché, petits pas rapides. Ne t\'arrête pas : relancer coûte plus cher.' },
    { nom: 'Poussée contre un mur', quantite: { sec: 40 }, materiel: [], geste: 'pousser', consigne: 'Mains au mur, corps penché, pousse fort en montant les genoux l\'un après l\'autre.' },
  ],
  [
    { nom: 'Traîneau tiré', quantite: { metres: 25 }, materiel: SALLE, geste: 'rowing', charge: [78, 103], arrondi: 5, consigne: 'Fléchis les jambes, dos plat. Tire la corde vers les hanches, puis recule d\'un pas.' },
    { nom: 'Rowing haltères', quantite: { reps: 24 }, materiel: ['Haltères'], geste: 'rowing', ...HALTERES, consigne: 'Buste penché, dos plat. Tire les coudes vers l\'arrière, sans donner d\'élan.' },
    { nom: 'Rowing élastique', quantite: { reps: 30 }, materiel: ['Élastiques'], geste: 'rowing', consigne: 'Pieds sur l\'élastique, buste penché, dos plat. Tire les coudes vers l\'arrière.' },
    { nom: 'Rowing inversé sous table', quantite: { reps: 12 }, materiel: [], geste: 'traction', consigne: 'Allongé sous une table solide, corps gainé, tire la poitrine vers le bord.' },
  ],
  [
    { nom: 'Burpees sautés en longueur', quantite: { metres: 40 }, materiel: SALLE, geste: 'burpee', consigne: 'Poitrine au sol, ramène les pieds, saute vers l\'avant. Garde un rythme que tu peux tenir.' },
    { nom: 'Burpees', quantite: { reps: 15 }, materiel: [], geste: 'burpee', consigne: 'Poitrine au sol, ramène les pieds, saute. Garde un rythme que tu peux tenir.' },
  ],
  [
    { nom: 'Rameur', quantite: { metres: 500 }, materiel: SALLE, geste: 'rameur', consigne: 'Pousse avec les jambes, puis ouvre le buste, puis tire les bras. Retour lent, dans l\'autre sens.' },
    { nom: 'Rameur', quantite: { metres: 500 }, materiel: ['Rameur'], geste: 'rameur', consigne: 'Pousse avec les jambes, puis ouvre le buste, puis tire les bras. Retour lent, dans l\'autre sens.' },
    { nom: 'Corde à sauter', quantite: { reps: 120 }, materiel: ['Corde à sauter'], geste: 'sauts', consigne: 'Petits sauts, poignets souples, talons qui touchent à peine.' },
    { nom: 'Sauts bras et jambes écartés', quantite: { reps: 60 }, materiel: [], geste: 'sauts', consigne: 'Atterris sur l\'avant du pied, genoux souples. Respire à chaque réception.' },
  ],
  [
    { nom: 'Marche du fermier', quantite: { metres: 100 }, materiel: SALLE, geste: 'porter', charge: [16, 24], arrondi: 4, parMain: true, consigne: 'Épaules basses, buste droit, petits pas rapides. Pose les poids avant que la prise lâche.' },
    { nom: 'Marche du fermier', quantite: { metres: 100 }, materiel: ['Haltères'], geste: 'porter', ...HALTERES, consigne: 'Épaules basses, buste droit, petits pas rapides.' },
    { nom: 'Marche avec un sac chargé', quantite: { metres: 100 }, materiel: [], geste: 'porter', consigne: 'Un sac lourd dans chaque main, ou un sac à dos rempli de livres. Épaules basses, buste droit.' },
  ],
  [
    { nom: 'Fentes avec sac de sable', quantite: { metres: 50 }, materiel: SALLE, geste: 'fente', charge: [10, 20], arrondi: 5, consigne: 'Le genou arrière touche le sol à chaque pas. Buste droit, pousse dans le talon avant.' },
    { nom: 'Fentes marchées', quantite: { metres: 50 }, materiel: ['Haltères'], geste: 'fente', ...HALTERES, consigne: 'Le genou arrière frôle le sol à chaque pas. Buste droit, pousse dans le talon avant.' },
    { nom: 'Fentes marchées', quantite: { metres: 50 }, materiel: [], geste: 'fente', consigne: 'Le genou arrière frôle le sol à chaque pas. Buste droit, pousse dans le talon avant.' },
  ],
  [
    { nom: 'Lancers de balle au mur', quantite: { reps: 50 }, materiel: SALLE, geste: 'lancer', charge: [4, 6], arrondi: 1, part: 1, consigne: 'Descends hanches sous les genoux, remonte d\'un coup et lance. Fais des séries de 10 à 15.' },
    { nom: 'Squat et poussée haltères', quantite: { reps: 25 }, materiel: ['Haltères'], geste: 'lancer', ...HALTERES, consigne: 'Descends en squat, remonte et pousse les haltères au-dessus de la tête, dans le même élan.' },
    { nom: 'Squats sautés', quantite: { reps: 30 }, materiel: [], geste: 'squat-libre', consigne: 'Descends contrôlé, saute, atterris sans bruit. Fais des séries de 10.' },
  ],
];

/** Les ateliers gardés selon le format : 8, 6 en reprise, 4 en version courte. */
const GARDES: Record<Format, number[]> = { normal: [0, 1, 2, 3, 4, 5, 6, 7], reprise: [0, 2, 4, 5, 6, 7], courte: [1, 3, 5, 7] };
export const METRES_PAR_TOUR = 400;

/** La séance, pas après pas. `facteur` : la part du poids de course (moins pour quelqu'un qui débute en musculation). */
export function seanceHyrox(profil: Pick<Profil, 'lieu' | 'materielMaison' | 'sexe'>, format: Format = 'normal', facteur = FACTEUR): PasHyrox[] {
  const maison = profil.lieu === 'Maison';
  const ateliers = GARDES[format].map((i): PasHyrox => {
    const v = ATELIERS[i].find((x) => !maison || x.materiel.every((m) => profil.materielMaison.includes(m))) ?? ATELIERS[i][ATELIERS[i].length - 1];
    const officiel = v.charge?.[profil.sexe === 'Femme' ? 0 : 1];
    const pas = v.arrondi ?? 1;
    const officielle = v.materiel === SALLE && officiel !== undefined;
    return {
      type: 'atelier', nom: v.nom, quantite: v.quantite, consigne: v.consigne, geste: v.geste, parMain: v.parMain,
      chargeKg: officiel === undefined ? undefined : Math.max(pas, Math.round((officiel * (v.part ?? facteur) * (format === 'reprise' ? 0.9 : 1)) / pas) * pas),
      chargeCourseKg: officielle ? officiel : undefined,
    };
  });
  const court = format !== 'normal';
  return [
    { type: 'echauffement', nom: 'Échauffement', quantite: { sec: court ? 300 : 600 }, geste: 'mobilite', consigne: 'Trottine doucement, puis bouge les hanches, les chevilles et les épaules. Finis par quelques squats.' },
    ...ateliers.flatMap((a): PasHyrox[] => [
      { type: 'course', nom: 'Course', quantite: { metres: METRES_PAR_TOUR }, geste: 'course', consigne: maison ? 'Dehors, ou 2 min 30 de course sur place. Tu dois pouvoir enchaîner l\'atelier sans pause.' : 'Sur tapis ou en salle. Tu dois pouvoir enchaîner l\'atelier sans pause.' },
      a,
    ]),
    { type: 'retour', nom: 'Retour au calme', quantite: { sec: court ? 180 : 300 }, geste: 'mobilite', consigne: 'Marche, souffle, relâche les jambes et le dos.' },
  ];
}

/** « 500 m », « 40 répétitions », « 40 s », « 10 min ». */
export const texteQuantite = (q: Quantite) => 'metres' in q ? `${q.metres} m` : 'reps' in q ? `${q.reps} répétitions` : q.sec >= 60 ? `${Math.round(q.sec / 60)} min` : `${q.sec} s`;
/** « 115 kg », « 2 × 20 kg ». */
export const texteCharge = (p: Pick<PasHyrox, 'chargeKg' | 'parMain'>) => (p.chargeKg ? `${p.parMain ? '2 × ' : ''}${String(p.chargeKg).replace('.', ',')} kg` : '');
