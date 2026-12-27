// Les aliments des repas : valeurs, rayon, régime, et le geste pour les cuisiner.
// Valeurs moyennes estimées, crues (légumineuses et thon : égouttés). À recalculer depuis une table officielle.

export type Unite = 'g' | 'ml' | 'u';
export type Aliment = {
  rayon: 0 | 1 | 2; // frais, épicerie, fruits et légumes
  /** m viande, f poisson, l lactose, g gluten, n fruits à coque. */
  marques: string;
  unite: Unite;
  /** Pour 100 g ou 100 ml, ou pour une unité. */
  kcal: number;
  proteines: number;
  /** Une portion normale, dans son unité : sert à remplacer un aliment par un autre. */
  portion: number;
  /** « le poulet », « les œufs » : pour l'écrire dans une étape. */
  le: string;
  /** L'étape de recette qui le prépare. */
  geste: string;
};

const x = (rayon: Aliment['rayon'], marques: string, unite: Unite, kcal: number, proteines: number, portion: number, le: string, geste = `Prépare ${le}.`): Aliment =>
  ({ rayon, marques, unite, kcal, proteines, portion, le, geste });

export const ALIMENTS: Record<string, Aliment> = {
  Poulet: x(0, 'm', 'g', 110, 23, 150, 'le poulet', 'Coupe le poulet en morceaux et fais-le dorer 8 à 10 min à la poêle, jusqu\'à ce qu\'il ne soit plus rosé au centre.'),
  Dinde: x(0, 'm', 'g', 110, 24, 150, 'la dinde', 'Coupe la dinde en morceaux et fais-la dorer 8 à 10 min à la poêle, jusqu\'à ce qu\'elle ne soit plus rosée au centre.'),
  'Bœuf haché 5 %': x(0, 'm', 'g', 130, 21, 150, 'le bœuf haché', 'Fais cuire le bœuf haché 6 à 8 min à la poêle en l\'émiettant, jusqu\'à ce qu\'il soit bien cuit.'),
  Saumon: x(0, 'f', 'g', 200, 20, 150, 'le saumon', 'Fais cuire le saumon 4 à 5 min de chaque côté à la poêle : il doit se défaire à la fourchette.'),
  Thon: x(1, 'f', 'g', 115, 26, 140, 'le thon', 'Égoutte le thon, émiette-le et réchauffe-le 2 min à la poêle.'),
  Tofu: x(0, '', 'g', 130, 14, 200, 'le tofu', 'Essuie le tofu, coupe-le en dés et fais-le dorer 8 min à la poêle.'),
  Œufs: x(0, '', 'u', 78, 6.8, 2, 'les œufs', 'Bats les œufs avec du sel et du poivre, puis cuis-les 3 à 4 min à la poêle, à feu moyen.'),
  Lentilles: x(1, '', 'g', 110, 8.5, 150, 'les lentilles', 'Rince et égoutte les lentilles, puis réchauffe-les 3 min.'),
  'Pois chiches': x(1, '', 'g', 130, 7.5, 150, 'les pois chiches', 'Rince et égoutte les pois chiches, puis réchauffe-les 3 min.'),
  'Haricots rouges': x(1, '', 'g', 110, 8, 150, 'les haricots rouges', 'Rince et égoutte les haricots rouges, puis réchauffe-les 3 min.'),
  'Riz basmati': x(1, '', 'g', 350, 8, 80, 'le riz', 'Rince le riz et cuis-le 11 min dans l\'eau bouillante salée.'),
  Quinoa: x(1, '', 'g', 365, 14, 80, 'le quinoa', 'Rince le quinoa et cuis-le 12 min dans deux fois son volume d\'eau.'),
  'Pâtes complètes': x(1, 'g', 'g', 350, 13, 90, 'les pâtes', 'Cuis les pâtes dans l\'eau bouillante salée, le temps indiqué sur le paquet.'),
  Semoule: x(1, 'g', 'g', 355, 12.5, 80, 'la semoule', 'Verse le même volume d\'eau bouillante sur la semoule, couvre 5 min, puis égraine-la.'),
  'Pommes de terre': x(2, '', 'g', 80, 2, 300, 'les pommes de terre', 'Coupe les pommes de terre en petits dés et cuis-les 15 min à l\'eau bouillante salée.'),
  'Patate douce': x(2, '', 'g', 86, 1.6, 250, 'la patate douce', 'Épluche la patate douce, coupe-la en petits dés et cuis-la 12 à 15 min à l\'eau bouillante salée.'),
  Brocolis: x(2, '', 'g', 34, 2.8, 200, 'les brocolis', 'Cuis les brocolis 6 à 8 min à la vapeur.'),
  'Haricots verts': x(2, '', 'g', 31, 1.8, 200, 'les haricots verts', 'Cuis les haricots verts 10 min à l\'eau bouillante salée.'),
  Courgettes: x(2, '', 'g', 17, 1.2, 200, 'les courgettes', 'Coupe les courgettes en rondelles et fais-les revenir 8 min à la poêle.'),
  Épinards: x(2, '', 'g', 23, 2.9, 200, 'les épinards', 'Fais tomber les épinards 3 min à la poêle.'),
  Poivrons: x(2, '', 'g', 28, 1, 200, 'les poivrons', 'Coupe les poivrons en lanières et fais-les revenir 8 min à la poêle.'),
  Carottes: x(2, '', 'g', 38, 0.8, 200, 'les carottes', 'Coupe les carottes en fines rondelles et fais-les revenir 10 min à la poêle.'),
  Skyr: x(0, 'l', 'g', 62, 10.5, 200, 'le skyr'),
  'Fromage blanc': x(0, 'l', 'g', 75, 7.5, 200, 'le fromage blanc'),
  'Yaourt soja': x(0, '', 'g', 50, 4, 200, 'le yaourt soja'),
  Banane: x(2, '', 'u', 107, 1.3, 1, 'la banane'),
  'Fruits rouges': x(2, '', 'g', 45, 1, 125, 'les fruits rouges'),
  Pomme: x(2, '', 'u', 80, 0.4, 1, 'la pomme'),
  Kiwi: x(2, '', 'u', 45, 0.8, 2, 'le kiwi'),
  Amandes: x(1, 'n', 'g', 610, 21, 25, 'les amandes'),
  'Beurre de cacahuète': x(1, 'n', 'g', 600, 25, 20, 'le beurre de cacahuète'),
  'Noix de cajou': x(1, 'n', 'g', 580, 18, 25, 'les noix de cajou'),
  'Graines de tournesol': x(1, '', 'g', 600, 21, 25, 'les graines de tournesol'),
  Avocat: x(2, '', 'u', 240, 3, 0.5, 'l\'avocat'),
  "Flocons d'avoine": x(1, 'g', 'g', 370, 13, 70, 'les flocons d\'avoine', 'Cuis les flocons d\'avoine 5 min à feu doux dans 250 ml d\'eau, en remuant.'),
  'Pain complet': x(1, 'g', 'g', 245, 9, 80, 'le pain complet', 'Fais griller le pain complet.'),
  'Galettes de riz': x(1, '', 'u', 28, 0.6, 6, 'les galettes de riz', 'Sors les galettes de riz : pas besoin de les griller.'),
  'Tomates concassées': x(1, '', 'g', 25, 1.2, 200, 'les tomates concassées'),
  Feta: x(0, 'l', 'g', 265, 15, 40, 'la feta'),
  'Lait de coco': x(1, '', 'ml', 180, 1.8, 80, 'le lait de coco'),
  Houmous: x(0, '', 'g', 280, 7, 60, 'le houmous'),
  'Pain pita': x(1, 'g', 'u', 165, 5.5, 1, 'le pain pita'),
  "Huile d'olive": x(1, '', 'g', 900, 0, 10, 'l\'huile d\'olive'),
};

/** Les aliments interchangeables, dans l'ordre où on les propose. */
export const FAMILLES: string[][] = [
  ['Poulet', 'Dinde', 'Bœuf haché 5 %', 'Saumon', 'Thon', 'Tofu'],
  ['Lentilles', 'Pois chiches', 'Haricots rouges'],
  ['Riz basmati', 'Quinoa', 'Pâtes complètes', 'Semoule'],
  ['Pommes de terre', 'Patate douce'],
  ['Brocolis', 'Haricots verts', 'Courgettes', 'Épinards', 'Poivrons', 'Carottes'],
  ['Skyr', 'Fromage blanc', 'Yaourt soja'],
  ['Banane', 'Fruits rouges', 'Pomme', 'Kiwi'],
  ['Amandes', 'Beurre de cacahuète', 'Noix de cajou', 'Graines de tournesol', 'Avocat'],
  ['Pain complet', 'Galettes de riz'],
];

/** Ce qu'on augmente dans un plat pour atteindre les protéines du jour. */
export const SOURCES_PROTEINES = [...FAMILLES[0], ...FAMILLES[5], 'Œufs'];
