// La forme du chemin sur l'écran (dessin seulement, pas de règle métier).

export const PAS = 104; // hauteur d'une case, en points

/** Position horizontale du chemin à la « case » t (t peut être décimal : entre deux cases). */
export const cheminX = (t: number, largeur: number) => largeur / 2 + largeur * 0.27 * Math.sin(t * 0.9 + 0.4);
