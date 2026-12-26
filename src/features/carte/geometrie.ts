// La forme du parcours sur l'écran (dessin seulement, pas de règle métier).
// Le parcours est une suite de modules dessinés par studio/mondes.cjs. Un module = 100 bornes (une semaine).
// Les nombres viennent de là-bas : si on change l'un, il faut changer l'autre et refaire les images.

/** On mesure la route en pas : 4 par module, un pas = 25 bornes. */
export const PAS_PAR_MODULE = 4;
export const BORNES_PAR_MODULE = 100;
/** Largeur d'un module, en unités du studio. Une unité à l'écran = largeur / 10. */
export const UNITES = 10;
/** Hauteur d'un pas, d'un module et de son image, en unités. */
export const PAS_U = 2.9;
export const IMAGE_MODULE = { hauteur: 17, auDessus: 4 };
const AMPLITUDE = 2.3;
const PHASE = 0.35;

/** Au-delà, le parcours reste au centre et le ciel remplit les côtés (tablette, web). */
export const LARGEUR_MAX = 560;

/** Position horizontale de la piste au pas t (décimal accepté ; 0 : l'entrée du premier module), en unités depuis le centre. */
export const pisteX = (t: number) => AMPLITUDE * Math.sin((2 * Math.PI * t) / PAS_PAR_MODULE + PHASE);
