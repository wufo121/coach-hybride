// Palette de l'app : le papier d'un dossard, l'encre de la nuit, et un bleu franc.
// Vert, orange et rouge sont réservés au feu du jour, le jaune aux objectifs, le bleu à l'action principale.
// Les images du parcours (assets/images/rendus) ont leurs propres couleurs, dans studio/.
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

/** Le sol de chaque paysage : il remplit les côtés sur un grand écran. Mêmes teintes que studio/mondes.cjs. */
export const SOLS = ['#A6E88F', '#D9D6F4', '#FFE3A6', '#5FC79A', '#EFF5FF', '#3A2F9C'] as const;
/** La lumière posée sur un décor quand on le retrouve plus loin (même ordre que decrireDecor dans src/core/voyage.ts). `null` : plein jour. */
export const LUMIERES = [null, { teinte: '#FF7A3C', force: 0.26 }, { teinte: '#1B1A6B', force: 0.42 }, { teinte: '#FF8FC7', force: 0.24 }] as const;
/** Le ciel au bout du parcours. */
export const CIEL = '#BFE4FF';

/** Le fond des décors de séance, là où l'image s'arrête. */
export const SCENE = { force: '#BBAAFF', course: '#BFE4FF', pelouse: '#92DB7C', podium: '#FF9FC0', nuages: '#F1F2FC', atelier: '#C6D0FF', atelierSol: '#AEBBFA' } as const;

/** Les teintes de l'avatar : la couleur, puis son ombre. Les clés sont celles du CATALOGUE (src/core/avatar.ts). */
export const TEINTES = {
  peau: {
    porcelaine: ['#FFDCC8', '#F3BDA3'], claire: ['#FBCBA7', '#E8A67E'], doree: ['#EDB07C', '#D18E59'],
    mate: ['#C98A58', '#A96C3E'], brune: ['#96603C', '#784828'], ebene: ['#6A4230', '#50301F'],
  },
  cheveux: {
    brun: ['#5A3524', '#432517'], noir: ['#2A2433', '#191520'], chatain: ['#94592F', '#744220'], blond: ['#F2C458', '#D9A233'],
    roux: ['#D9622B', '#B4481A'], gris: ['#B9BDCF', '#979CB4'], bleu: ['#4C7DFF', '#3059D6'], rose: ['#FF86B4', '#E4608F'],
  },
  iris: { marron: '#5B341F', noir: '#1C1830', bleu: '#2F7BE0', vert: '#2C8F5B', gris: '#66708C' },
  tissu: {
    bleu: ['#3F55FF', '#2A38D8'], nuit: ['#2B2A63', '#1C1B49'], corail: ['#FF6B4A', '#DE4A2C'], citron: ['#D9F24B', '#B3CC22'], menthe: ['#4FDDB4', '#2BB790'],
    lilas: ['#A88BFF', '#8766E6'], rose: ['#FF86B4', '#E4608F'], blanc: ['#FFFFFF', '#D7DBF0'], noir: ['#34323F', '#211F2A'], sable: ['#F1D9B0', '#D8BB88'],
  },
} as const;
