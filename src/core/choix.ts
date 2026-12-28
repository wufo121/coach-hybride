/** Les choix qui se touchent en image : ce qu'on propose, et le nom du dessin de chacun (studio/icones.cjs et icones-profil.cjs). */
export const SEXES = ['Homme', 'Femme'] as const;
export const ZONES = ['Genou', 'Dos', 'Épaule', 'Cheville'] as const;
/** Au check-in, on peut avoir mal ailleurs qu'à une zone sensible. */
export const ZONES_DOULEUR = [...ZONES, 'Hanche', 'Mollet'] as const;
export const COURSES = ['Hyrox', '10 km', 'Semi', 'Marathon', 'Trail', 'Ultra-trail', 'Pas de course'] as const;
/** Les distances à objectif de temps, dans l'écran Objectifs. */
export const DISTANCES = ['5 km', '10 km', 'Semi', 'Marathon'] as const;
export const PARALLELES = ['Plus de muscle', 'Prise de force', 'Perte de poids', 'Forme générale'] as const;
export const LIEUX = ['Salle complète', 'Maison'] as const;
export const MATERIEL = ['Haltères', 'Kettlebell', 'Barre + poids', 'Banc', 'Barre de traction', 'Élastiques', 'Corde à sauter', 'Rameur'] as const;
export const REGIMES = ['Omnivore', 'Végétarien'] as const;
export const AIME = ['Poulet', 'Bœuf haché 5 %', 'Saumon', 'Œufs', 'Riz basmati', 'Pâtes complètes', 'Patate douce', 'Avocat', 'Skyr', 'Beurre de cacahuète'] as const;
export const AIME_PAS = ['Brocolis', 'Épinards', 'Courgettes', 'Poivrons', 'Carottes', 'Saumon', 'Thon', 'Tofu', 'Œufs', 'Lentilles', 'Pois chiches', 'Avocat', 'Banane', 'Feta'] as const;
export const SANS = ['lactose', 'gluten', 'fruits à coque', 'poisson'] as const;

export type Choix = (typeof SEXES | typeof ZONES_DOULEUR | typeof COURSES | typeof DISTANCES | typeof PARALLELES | typeof LIEUX | typeof MATERIEL | typeof REGIMES | typeof AIME | typeof AIME_PAS | typeof SANS)[number];

export const DESSIN = {
  Homme: 'homme', Femme: 'femme',
  Genou: 'genou', Dos: 'dos', Épaule: 'epaule', Cheville: 'cheville', Hanche: 'hanche', Mollet: 'mollet',
  Hyrox: 'hyrox', '5 km': 'medaille-5', '10 km': 'medaille-10', Semi: 'medaille-21', Marathon: 'medaille-42', Trail: 'trail', 'Ultra-trail': 'ultra', 'Pas de course': 'sans-course',
  'Plus de muscle': 'muscle', 'Prise de force': 'force', 'Perte de poids': 'balance', 'Forme générale': 'forme',
  'Salle complète': 'salle', Maison: 'maison',
  Haltères: 'halteres', Kettlebell: 'kettlebell', 'Barre + poids': 'barre', Banc: 'banc', 'Barre de traction': 'traction', Élastiques: 'elastiques', 'Corde à sauter': 'corde', Rameur: 'rameur',
  Omnivore: 'omnivore', Végétarien: 'vegetarien',
  Poulet: 'poulet', 'Bœuf haché 5 %': 'boeuf-hache', Saumon: 'saumon', Œufs: 'oeufs', 'Riz basmati': 'riz', 'Pâtes complètes': 'pates', 'Patate douce': 'patate-douce', Avocat: 'avocat', Skyr: 'skyr', 'Beurre de cacahuète': 'beurre-cacahuete',
  Brocolis: 'brocolis', Épinards: 'epinards', Courgettes: 'courgettes', Poivrons: 'poivrons', Carottes: 'carottes', Thon: 'thon', Tofu: 'tofu', Lentilles: 'lentilles', 'Pois chiches': 'pois-chiches', Banane: 'banane', Feta: 'feta',
  lactose: 'lait', gluten: 'ble', 'fruits à coque': 'coque', poisson: 'poisson',
} as const satisfies Record<Choix, string>;

/** Les dessins posés à côté d'une question (âge, date…) : ils ne se choisissent pas. */
export const REPERES = ['age', 'poids', 'taille', 'date', 'distance', 'cible'] as const;

export type Dessin = (typeof DESSIN)[Choix] | (typeof REPERES)[number];
