// Repas de la semaine selon les goûts, et liste de courses qui en découle.
// Valeurs nutritionnelles estimées : à recalculer depuis une table officielle et à faire relire.

export type Unite = 'g' | 'ml' | 'u';
export type Ingredient = { nom: string; quantite: number; unite: Unite };
export type Plat = {
  creneau: 0 | 1 | 2 | 3; // matin, midi, soir, collation
  etiquette: string;
  kcal: number;
  proteines: number;
  minutes: number;
  budget: 1 | 2 | 3;
  ingredients: Ingredient[];
};
export type Gouts = {
  vegetarien: boolean;
  sans: string[]; // 'lactose', 'gluten', 'fruits à coque', 'poisson'
  aimePas: string[];
  adore: string[];
  tempsMaxMin: number;
  budget: number;
};

export const GOUTS_PAR_DEFAUT: Gouts = { vegetarien: false, sans: [], aimePas: [], adore: [], tempsMaxMin: 45, budget: 3 };
export const CRENEAUX = ['Matin', 'Midi', 'Soir', 'Collation'] as const;
export const RAYONS = ['Frais', 'Épicerie', 'Fruits et légumes'] as const;

/** Familles d'ingrédients interchangeables. */
const FAMILLES: string[][] = [
  ['Poulet', 'Dinde', 'Bœuf haché 5 %', 'Saumon', 'Thon', 'Tofu'],
  ['Lentilles', 'Pois chiches', 'Haricots rouges'],
  ['Riz basmati', 'Quinoa', 'Pâtes complètes', 'Semoule'],
  ['Pommes de terre', 'Patate douce'],
  ['Brocolis', 'Haricots verts', 'Courgettes', 'Épinards', 'Poivrons', 'Carottes'],
  ['Skyr', 'Fromage blanc', 'Yaourt soja'],
  ['Banane', 'Fruits rouges', 'Pomme', 'Kiwi'],
  ['Amandes', 'Beurre de cacahuète', 'Noix de cajou', 'Avocat'],
  ["Flocons d'avoine", 'Pain complet', 'Galettes de riz'],
];

/** [rayon, marques] : m viande, f poisson, l lactose, g gluten, n fruits à coque. */
const INFOS: Record<string, [number, string]> = {
  Poulet: [0, 'm'], Dinde: [0, 'm'], 'Bœuf haché 5 %': [0, 'm'], Saumon: [0, 'f'], Thon: [1, 'f'], Tofu: [0, ''], Œufs: [0, ''],
  Lentilles: [1, ''], 'Pois chiches': [1, ''], 'Haricots rouges': [1, ''], 'Riz basmati': [1, ''], Quinoa: [1, ''],
  'Pâtes complètes': [1, 'g'], Semoule: [1, 'g'], 'Pommes de terre': [2, ''], 'Patate douce': [2, ''], Brocolis: [2, ''],
  'Haricots verts': [2, ''], Courgettes: [2, ''], Épinards: [2, ''], Poivrons: [2, ''], Carottes: [2, ''], Skyr: [0, 'l'],
  'Fromage blanc': [0, 'l'], 'Yaourt soja': [0, ''], Banane: [2, ''], 'Fruits rouges': [2, ''], Pomme: [2, ''], Kiwi: [2, ''],
  Amandes: [1, 'n'], 'Beurre de cacahuète': [1, 'n'], 'Noix de cajou': [1, 'n'], Avocat: [2, ''], "Flocons d'avoine": [1, 'g'],
  'Pain complet': [1, 'g'], 'Galettes de riz': [1, ''], 'Tomates concassées': [1, ''], Feta: [0, 'l'], 'Lait de coco': [1, ''],
  Houmous: [0, ''], 'Pain pita': [1, 'g'], "Huile d'olive": [1, ''],
};

const p = (creneau: Plat['creneau'], etiquette: string, kcal: number, proteines: number, minutes: number, budget: Plat['budget'], ing: [string, number, Unite][]): Plat =>
  ({ creneau, etiquette, kcal, proteines, minutes, budget, ingredients: ing.map(([nom, quantite, unite]) => ({ nom, quantite, unite })) });

export const PLATS: Plat[] = [
  p(0, 'Overnight oats', 480, 32, 5, 1, [["Flocons d'avoine", 80, 'g'], ['Skyr', 150, 'g'], ['Banane', 1, 'u'], ['Beurre de cacahuète', 15, 'g']]),
  p(0, 'Omelette', 470, 28, 10, 1, [['Œufs', 3, 'u'], ['Pain complet', 60, 'g'], ['Avocat', 0.5, 'u']]),
  p(0, 'Porridge', 450, 22, 8, 2, [["Flocons d'avoine", 80, 'g'], ['Yaourt soja', 150, 'g'], ['Fruits rouges', 100, 'g'], ['Amandes', 15, 'g']]),
  p(0, 'Tartines', 420, 26, 5, 1, [['Pain complet', 80, 'g'], ['Fromage blanc', 150, 'g'], ['Kiwi', 2, 'u']]),
  p(1, '', 620, 48, 25, 1, [['Poulet', 160, 'g'], ['Riz basmati', 90, 'g'], ['Brocolis', 200, 'g'], ["Huile d'olive", 10, 'g']]),
  p(1, 'Bowl', 610, 30, 30, 1, [['Lentilles', 80, 'g'], ['Patate douce', 200, 'g'], ['Feta', 50, 'g'], ['Épinards', 80, 'g']]),
  p(1, '', 640, 42, 15, 1, [['Pâtes complètes', 100, 'g'], ['Thon', 120, 'g'], ['Tomates concassées', 200, 'g']]),
  p(1, '', 650, 40, 25, 3, [['Saumon', 140, 'g'], ['Quinoa', 80, 'g'], ['Courgettes', 200, 'g']]),
  p(1, 'Wok', 600, 32, 20, 2, [['Tofu', 180, 'g'], ['Riz basmati', 90, 'g'], ['Poivrons', 150, 'g']]),
  p(2, 'Chili', 670, 45, 40, 2, [['Bœuf haché 5 %', 150, 'g'], ['Haricots rouges', 120, 'g'], ['Tomates concassées', 200, 'g'], ['Riz basmati', 70, 'g']]),
  p(2, 'Curry', 650, 24, 30, 1, [['Pois chiches', 150, 'g'], ['Riz basmati', 80, 'g'], ['Lait de coco', 100, 'ml'], ['Épinards', 100, 'g']]),
  p(2, '', 600, 46, 35, 1, [['Dinde', 160, 'g'], ['Pommes de terre', 300, 'g'], ['Haricots verts', 200, 'g'], ["Huile d'olive", 10, 'g']]),
  p(2, 'Omelette', 560, 28, 20, 1, [['Œufs', 3, 'u'], ['Pommes de terre', 250, 'g'], ['Carottes', 100, 'g']]),
  p(2, '', 660, 40, 30, 3, [['Saumon', 140, 'g'], ['Patate douce', 250, 'g'], ['Épinards', 120, 'g']]),
  p(3, '', 260, 24, 2, 1, [['Skyr', 200, 'g'], ['Amandes', 25, 'g']]),
  p(3, '', 300, 11, 5, 1, [['Houmous', 80, 'g'], ['Pain pita', 1, 'u'], ['Carottes', 100, 'g']]),
  p(3, '', 290, 8, 2, 1, [['Banane', 1, 'u'], ['Beurre de cacahuète', 20, 'g'], ['Galettes de riz', 3, 'u']]),
  p(3, '', 220, 14, 10, 1, [['Œufs', 2, 'u'], ['Pomme', 1, 'u']]),
];

export function ingredientOk(nom: string, g: Gouts): boolean {
  if (g.aimePas.includes(nom)) return false;
  const marques = INFOS[nom]?.[1] ?? '';
  if (g.vegetarien && /[mf]/.test(marques)) return false;
  if (g.sans.includes('lactose') && marques.includes('l')) return false;
  if (g.sans.includes('gluten') && marques.includes('g')) return false;
  if (g.sans.includes('fruits à coque') && marques.includes('n')) return false;
  if (g.sans.includes('poisson') && marques.includes('f')) return false;
  return true;
}

/** Remplace un ingrédient refusé par le premier équivalent accepté de sa famille. */
export function remplacer(nom: string, g: Gouts): string {
  if (ingredientOk(nom, g)) return nom;
  const famille = FAMILLES.find((f) => f.includes(nom));
  return famille?.find((x) => ingredientOk(x, g)) ?? nom;
}

export function platsValides(creneau: number, g: Gouts): Plat[] {
  const duCreneau = PLATS.filter((x) => x.creneau === creneau);
  const selonRegime = duCreneau.filter((x) => x.ingredients.every((i) => ingredientOk(remplacer(i.nom, g), g)));
  const complets = selonRegime.filter((x) => x.minutes <= g.tempsMaxMin && x.budget <= g.budget);
  const retenus = complets.length ? complets : selonRegime.length ? selonRegime : duCreneau;
  // Un plat qui contient un ingrédient adoré revient deux fois plus souvent.
  return retenus.flatMap((x) => (x.ingredients.some((i) => g.adore.includes(remplacer(i.nom, g))) ? [x, x] : [x]));
}

export function nomPlat(plat: Plat, g: Gouts): string {
  const noms = plat.ingredients.map((i) => remplacer(i.nom, g)).filter((n) => n !== "Huile d'olive");
  const suite = noms.slice(0, plat.etiquette ? 2 : 3).join(', ').toLowerCase();
  return plat.etiquette ? `${plat.etiquette} · ${suite}` : suite.charAt(0).toUpperCase() + suite.slice(1);
}

/** `decalages` : nombre de fois où l'utilisateur a demandé un autre plat, par clé "semaine-jour-créneau". */
export function planDuJour(kcalCible: number, jour: number, semaine: number, g: Gouts, decalages: Record<string, number> = {}) {
  const plats = [0, 1, 2, 3].map((c) => {
    const valides = platsValides(c, g);
    return valides[(jour + [0, 0, 2, 1][c] + semaine * 3 + (decalages[`${semaine}-${jour}-${c}`] ?? 0)) % valides.length];
  });
  // Les portions sont ajustées pour atteindre les calories du jour.
  const facteur = kcalCible / plats.reduce((a, x) => a + x.kcal, 0);
  return { plats, facteur };
}

export type LigneCourses = { nom: string; quantite: number; unite: Unite; rayon: number };

export function listeDeCourses(kcalParJour: number[], semaine: number, g: Gouts, decalages: Record<string, number> = {}): LigneCourses[] {
  const total = new Map<string, LigneCourses>();
  kcalParJour.forEach((kcal, jour) => {
    const { plats, facteur } = planDuJour(kcal, jour, semaine, g, decalages);
    plats.forEach((plat) => plat.ingredients.forEach((i) => {
      const nom = remplacer(i.nom, g);
      const cle = `${nom}|${i.unite}`;
      const ligne = total.get(cle) ?? { nom, quantite: 0, unite: i.unite, rayon: INFOS[nom]?.[0] ?? 1 };
      ligne.quantite += i.quantite * facteur;
      total.set(cle, ligne);
    }));
  });
  return [...total.values()].sort((a, b) => a.rayon - b.rayon || a.nom.localeCompare(b.nom));
}

export function quantiteLisible(quantite: number, unite: Unite, arrondiSuperieur = false): string {
  if (unite === 'u') return `× ${Math.max(1, arrondiSuperieur ? Math.ceil(quantite) : Math.round(quantite))}`;
  if (quantite >= 1000) return `${(quantite / 1000).toFixed(1).replace('.', ',')} ${unite === 'g' ? 'kg' : 'L'}`;
  return `${quantite < 30 ? Math.round(quantite) : Math.round(quantite / 10) * 10} ${unite}`;
}
