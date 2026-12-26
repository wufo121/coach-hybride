// La forme du parcours sur l'écran (dessin seulement, pas de règle métier).
// Le parcours est une suite de modules de circuit, rendus en 3D par studio/mondes.py. Un module = 4 cases.
// Les nombres viennent de là-bas : si on change l'un, il faut changer l'autre et refaire les images.

export const CASES_PAR_MODULE = 4;
/** Largeur d'un module, en unités du studio. Une unité à l'écran = largeur / 10. */
export const UNITES = 10;
/** Hauteur d'une case, d'un module et de son image, en unités. */
export const PAS_U = 2.9;
export const IMAGE_MODULE = { hauteur: 17, auDessus: 4 };
const AMPLITUDE = 2.3;
const PHASE = 0.35;

/** Au-delà, le parcours reste au centre et le ciel remplit les côtés (tablette, web). */
export const LARGEUR_MAX = 560;

/** Le module d'une case. */
export const moduleDe = (t: number) => Math.floor((t + 0.5) / CASES_PAR_MODULE);

/** Position horizontale de la piste à la « case » t (t peut être décimal : entre deux cases), en unités depuis le centre. */
export const pisteX = (t: number) => AMPLITUDE * Math.sin((2 * Math.PI * (t + 0.5)) / CASES_PAR_MODULE + PHASE);
