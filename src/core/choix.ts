/** Les choix qui se touchent en image : ce qu'on propose, et le nom du dessin de chacun (studio/icones.cjs). */
export const LIEUX = ['Salle complète', 'Maison'] as const;
export const MATERIEL = ['Haltères', 'Kettlebell', 'Barre + poids', 'Banc', 'Barre de traction', 'Élastiques', 'Corde à sauter', 'Rameur'] as const;
export const REGIMES = ['Omnivore', 'Végétarien'] as const;
export const AIME = ['Poulet', 'Bœuf haché 5 %', 'Saumon', 'Œufs', 'Riz basmati', 'Pâtes complètes', 'Patate douce', 'Avocat', 'Skyr', 'Beurre de cacahuète'] as const;
export const AIME_PAS = ['Brocolis', 'Épinards', 'Courgettes', 'Poivrons', 'Carottes', 'Saumon', 'Thon', 'Tofu', 'Œufs', 'Lentilles', 'Pois chiches', 'Avocat', 'Banane', 'Feta'] as const;
export const SANS = ['lactose', 'gluten', 'fruits à coque', 'poisson'] as const;

export type Choix = (typeof LIEUX | typeof MATERIEL | typeof REGIMES | typeof AIME | typeof AIME_PAS | typeof SANS)[number];

export const DESSIN = {
  'Salle complète': 'salle', Maison: 'maison',
  Haltères: 'halteres', Kettlebell: 'kettlebell', 'Barre + poids': 'barre', Banc: 'banc', 'Barre de traction': 'traction', Élastiques: 'elastiques', 'Corde à sauter': 'corde', Rameur: 'rameur',
  Omnivore: 'omnivore', Végétarien: 'vegetarien',
  Poulet: 'poulet', 'Bœuf haché 5 %': 'boeuf-hache', Saumon: 'saumon', Œufs: 'oeufs', 'Riz basmati': 'riz', 'Pâtes complètes': 'pates', 'Patate douce': 'patate-douce', Avocat: 'avocat', Skyr: 'skyr', 'Beurre de cacahuète': 'beurre-cacahuete',
  Brocolis: 'brocolis', Épinards: 'epinards', Courgettes: 'courgettes', Poivrons: 'poivrons', Carottes: 'carottes', Thon: 'thon', Tofu: 'tofu', Lentilles: 'lentilles', 'Pois chiches': 'pois-chiches', Banane: 'banane', Feta: 'feta',
  lactose: 'lait', gluten: 'ble', 'fruits à coque': 'coque', poisson: 'poisson',
} as const satisfies Record<Choix, string>;

export type Dessin = (typeof DESSIN)[Choix];
