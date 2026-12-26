// La forme de la route sur l'écran (dessin seulement, pas de règle métier).
// La route est une fresque de bandes dessinées par studio/mondes.cjs. Une bande = 100 bornes (une semaine).
// Les nombres et la courbe viennent de là-bas : si on change l'un, il faut changer l'autre et refaire les images.

/** On mesure la route en pas : 4 par bande, un pas = 25 bornes. */
export const BORNES_PAR_BANDE = 100;
export const BORNES_PAR_PAS = 25;
/** La fresque complète : 12 bandes, puis elle recommence sans raccord. */
export const BANDES_PAR_TOUR = 12;
/** Largeur d'une bande, en unités du studio. Une unité à l'écran = largeur / 10. */
export const UNITES = 10;
/** Hauteur d'une bande, en unités. */
export const BANDE_U = 11.6;

/** Au-delà, la route reste au centre et le sol continue sur les côtés (tablette, web). */
export const LARGEUR_MAX = 560;

/** Position horizontale du milieu de la route à une borne, en unités depuis le centre. */
export function routeX(borne: number): number {
  const t = borne / BORNES_PAR_PAS;
  return 1.5 * Math.cos((Math.PI * t) / 4) + (0.62 + 0.3 * Math.sin((6 * Math.PI * t) / 48)) * Math.sin((3 * Math.PI * t) / 4) + 0.55 * Math.sin((10 * Math.PI * t) / 48);
}

/** Le côté de la route où il y a le plus de place (-1 : gauche, 1 : droite) : la fresque y laisse un trou pour les ravitos et les bornes. */
export const coteLibre = (borne: number) => (routeX(borne) > 0 ? -1 : 1);
