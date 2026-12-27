// Repas de la semaine selon les goûts, et liste de courses qui en découle.
// Valeurs nutritionnelles estimées (src/core/aliments.ts) : à recalculer depuis une table officielle et à faire relire.
import { ALIMENTS, FAMILLES, SOURCES_PROTEINES, type Unite } from './aliments';
import type { Besoins } from './nutrition';

export type Ingredient = { nom: string; quantite: number; unite: Unite };
export type Plat = {
  creneau: 0 | 1 | 2 | 3; // matin, midi, soir, collation
  etiquette: string;
  minutes: number;
  budget: 1 | 2 | 3;
  ingredients: Ingredient[];
  /** Un nombre : le geste de cuisson de cet ingrédient (ou de son remplaçant). Un texte : `{0}` devient « le poulet ». */
  etapes: (number | string)[];
};
/** Un plat prêt à servir : remplacements faits, quantités du jour, et ce qu'il apporte vraiment. */
export type RepasServi = { nom: string; minutes: number; ingredients: Ingredient[]; kcal: number; proteines: number; etapes: string[] };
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
/** La part de la journée de chaque créneau. Elle est fixe : changer un repas ne modifie jamais les autres. */
const PARTS = [0.25, 0.33, 0.3, 0.12] as const;

const p = (creneau: Plat['creneau'], etiquette: string, minutes: number, budget: Plat['budget'], ing: [string, number][], etapes: Plat['etapes']): Plat =>
  ({ creneau, etiquette, minutes, budget, etapes, ingredients: ing.map(([nom, quantite]) => ({ nom, quantite, unite: ALIMENTS[nom].unite })) });

// Chaque plat contient une source de protéines : c'est elle qu'on augmente pour atteindre l'objectif.
export const PLATS: Plat[] = [
  p(0, 'Overnight oats', 5, 1, [["Flocons d'avoine", 70], ['Skyr', 200], ['Banane', 1], ['Beurre de cacahuète', 15]],
    ["La veille, mélange {0} et {1} avec 100 ml d'eau dans un bocal.", 'Ferme et laisse une nuit au frais.', 'Le matin, ajoute {2} et {3}.']),
  p(0, 'Omelette', 10, 1, [['Œufs', 3], ['Pain complet', 60], ['Avocat', 0.5], ['Skyr', 100]],
    [0, 'Sers avec {1} et {2}.', 'Termine par {3}.']),
  p(0, 'Porridge', 8, 2, [["Flocons d'avoine", 60], ['Skyr', 200], ['Fruits rouges', 100], ['Amandes', 15]],
    [0, 'Hors du feu, ajoute {1}.', 'Termine avec {2} et {3}.']),
  p(0, 'Tartines', 5, 1, [['Pain complet', 80], ['Fromage blanc', 250], ['Kiwi', 2]],
    [0, 'Sers avec {1}.', 'Ajoute {2}, dessus ou à côté.']),
  p(1, '', 25, 1, [['Poulet', 160], ['Riz basmati', 90], ['Brocolis', 200], ["Huile d'olive", 10]],
    [1, 2, 0, 'Sers le tout avec {3}, du sel et du poivre.']),
  p(1, 'Bowl', 30, 1, [['Lentilles', 150], ['Patate douce', 200], ['Œufs', 2], ['Feta', 40], ['Épinards', 80]],
    [1, 0, 4, 'Cuis {2} 9 min dans l\'eau bouillante, puis écale.', 'Mets le tout dans un bol et émiette {3} dessus.']),
  p(1, '', 15, 1, [['Pâtes complètes', 100], ['Thon', 140], ['Tomates concassées', 200]],
    [0, 1, 'Ajoute {2} et laisse chauffer 5 min.', 'Mélange avec {0}.']),
  p(1, '', 25, 3, [['Saumon', 150], ['Quinoa', 80], ['Courgettes', 200], ["Huile d'olive", 5]],
    [1, 2, 0, 'Sers avec {3}, du sel, du poivre et un peu de citron.']),
  p(1, 'Wok', 20, 2, [['Tofu', 200], ['Riz basmati', 80], ['Poivrons', 150]],
    [1, 0, 2, 'Mélange à feu vif 2 min avec tes épices.']),
  p(2, 'Chili', 40, 2, [['Bœuf haché 5 %', 150], ['Haricots rouges', 120], ['Tomates concassées', 200], ['Riz basmati', 70]],
    [0, 1, 'Ajoute {2}, du cumin et du paprika, puis laisse mijoter 20 min.', 3, 'Sers le chili sur {3}.']),
  p(2, 'Curry', 30, 1, [['Pois chiches', 150], ['Poulet', 120], ['Riz basmati', 70], ['Lait de coco', 80], ['Épinards', 100]],
    [2, 1, 0, 4, 'Verse {3}, ajoute du curry et laisse mijoter 8 min.', 'Sers avec {2}.']),
  p(2, '', 35, 1, [['Dinde', 160], ['Pommes de terre', 300], ['Haricots verts', 200], ["Huile d'olive", 10]],
    [1, 2, 0, 'Sers le tout avec {3}, du sel et du poivre.']),
  p(2, 'Omelette', 20, 1, [['Œufs', 4], ['Pommes de terre', 250], ['Carottes', 100], ['Skyr', 150]],
    [1, 2, 0, 'Sers le tout ensemble.', 'En dessert, {3}.']),
  p(2, '', 30, 3, [['Saumon', 150], ['Patate douce', 250], ['Épinards', 120], ["Huile d'olive", 5]],
    [1, 2, 0, 'Sers avec {3}, du sel, du poivre et un peu de citron.']),
  p(3, '', 2, 1, [['Skyr', 200], ['Amandes', 25]], ['Mets {0} dans un bol.', 'Ajoute {1} dessus.']),
  p(3, '', 5, 1, [['Houmous', 50], ['Pain pita', 1], ['Carottes', 100], ['Skyr', 150]],
    ['Réchauffe {1} 1 min au grille-pain.', 'Coupe {2} en bâtonnets et trempe-les, avec {1}, dans {0}.', 'Termine par {3}.']),
  p(3, '', 2, 1, [['Banane', 1], ['Beurre de cacahuète', 15], ['Galettes de riz', 2], ['Skyr', 150]],
    ['Garnis {2} avec {1}.', 'Ajoute {0}, dessus ou à côté.', 'Termine par {3}.']),
  p(3, '', 10, 1, [['Œufs', 2], ['Pomme', 1]], ['Cuis {0} 9 min dans l\'eau bouillante, puis écale.', 'Sers avec {1}.']),
];

export function ingredientOk(nom: string, g: Gouts): boolean {
  if (g.aimePas.includes(nom)) return false;
  const marques = ALIMENTS[nom]?.marques ?? '';
  if (g.vegetarien && /[mf]/.test(marques)) return false;
  if (g.sans.includes('lactose') && marques.includes('l')) return false;
  if (g.sans.includes('gluten') && marques.includes('g')) return false;
  if (g.sans.includes('fruits à coque') && marques.includes('n')) return false;
  if (g.sans.includes('poisson') && marques.includes('f')) return false;
  return true;
}

/** Ce qu'on peut proposer d'aimer ou non : rien que le régime interdise déjà. */
export const compatibles = (noms: string[], g: Gouts) => noms.filter((nom) => ingredientOk(nom, { ...g, aimePas: [] }));

/** Après un changement de régime : ce qui n'est plus compatible sort de « J'adore » et de « Je n'aime pas ». */
export const accorderGouts = (g: Gouts): Gouts => ({ ...g, adore: compatibles(g.adore, g), aimePas: compatibles(g.aimePas, g) });

/** Remplace un ingrédient refusé par le premier équivalent accepté de sa famille. */
export function remplacer(nom: string, g: Gouts): string {
  if (ingredientOk(nom, g)) return nom;
  const famille = FAMILLES.find((f) => f.includes(nom));
  return famille?.find((x) => ingredientOk(x, g)) ?? nom;
}

/** Le même ingrédient, ou son équivalent : une portion de l'un vaut une portion de l'autre (1 banane = 125 g de fruits rouges). */
function adapterIngredient(i: Ingredient, g: Gouts): Ingredient {
  const nom = remplacer(i.nom, g);
  return { nom, unite: ALIMENTS[nom].unite, quantite: (i.quantite / ALIMENTS[i.nom].portion) * ALIMENTS[nom].portion };
}

export function platsValides(creneau: number, g: Gouts): Plat[] {
  const duCreneau = PLATS.filter((x) => x.creneau === creneau);
  const permis = (goutsTestes: Gouts) => duCreneau.filter((x) => x.ingredients.every((i) => ingredientOk(remplacer(i.nom, g), goutsTestes)));
  const selonGouts = permis(g);
  const complets = selonGouts.filter((x) => x.minutes <= g.tempsMaxMin && x.budget <= g.budget);
  // Rien ne convient : on cède sur le temps et le budget, puis sur les goûts, et en dernier sur le régime.
  const retenus = [complets, selonGouts, permis({ ...g, aimePas: [] }), duCreneau].find((x) => x.length)!;
  // Un plat qui contient un ingrédient adoré revient deux fois plus souvent.
  return retenus.flatMap((x) => (x.ingredients.some((i) => g.adore.includes(remplacer(i.nom, g))) ? [x, x] : [x]));
}

export function nomPlat(plat: Plat, g: Gouts): string {
  const noms = plat.ingredients.map((i) => remplacer(i.nom, g)).filter((n) => n !== "Huile d'olive");
  const suite = noms.slice(0, plat.etiquette ? 2 : 3).join(', ').toLowerCase();
  return plat.etiquette ? `${plat.etiquette} · ${suite}` : suite.charAt(0).toUpperCase() + suite.slice(1);
}

const apport = (i: Ingredient, cle: 'kcal' | 'proteines') => (ALIMENTS[i.nom][cle] * i.quantite) / (i.unite === 'u' ? 1 : 100);
const total = (liste: Ingredient[], cle: 'kcal' | 'proteines') => liste.reduce((a, i) => a + apport(i, cle), 0);
const entre = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
/** Une quantité qu'on peut vraiment peser ou compter : un œuf entier, une demi-banane, 5 g près. */
const arrondir = ({ nom, quantite, unite }: Ingredient): Ingredient => {
  const pas = unite !== 'u' ? 5 : ['Avocat', 'Pain pita', 'Banane', 'Pomme'].includes(nom) ? 0.5 : 1;
  return { nom, unite, quantite: Math.max(pas, Math.round(quantite / pas) * pas) };
};

/**
 * Règle les portions d'un plat : d'abord la source de protéines, pour viser les protéines du créneau,
 * puis le reste du plat, pour viser ses calories. Les bornes gardent une assiette normale.
 */
export function servir(plat: Plat, kcal: number, proteines: number, g: Gouts): RepasServi {
  const base = plat.ingredients.map((i) => adapterIngredient(i, g));
  const estSource = (i: Ingredient) => SOURCES_PROTEINES.includes(i.nom);
  const sources = base.filter(estSource);
  const reste = base.filter((i) => !estSource(i));
  const [ks, ps, kr, pr] = [total(sources, 'kcal'), total(sources, 'proteines'), total(reste, 'kcal'), total(reste, 'proteines')];
  // Deux inconnues (facteurs a et b) : a × ks + b × kr = kcal, et a × ps + b × pr = proteines.
  const a = entre((proteines * kr - kcal * pr) / (ps * kr - ks * pr), 0.5, 2.2);
  const servies = sources.map((i) => arrondir({ ...i, quantite: i.quantite * a }));
  const b = entre((kcal - total(servies, 'kcal')) / kr, 0.3, 2.2);
  const ingredients = base.map((i) => (estSource(i) ? servies[sources.indexOf(i)] : arrondir({ ...i, quantite: i.quantite * b })));
  return {
    nom: nomPlat(plat, g), minutes: plat.minutes, ingredients,
    kcal: Math.round(total(ingredients, 'kcal') / 10) * 10, proteines: Math.round(total(ingredients, 'proteines')),
    etapes: plat.etapes.map((e) => {
      const texte = typeof e === 'number' ? ALIMENTS[ingredients[e].nom].geste : e.replace(/\{(\d)\}/g, (_, n: string) => ALIMENTS[ingredients[Number(n)].nom].le);
      return texte.charAt(0).toUpperCase() + texte.slice(1);
    }),
  };
}

type Cible = Pick<Besoins, 'kcal' | 'proteinesG'>;

/**
 * Les 4 repas d'un jour. `decalages` : nombre de fois où l'utilisateur a demandé un autre plat, par clé "semaine-jour-créneau".
 * `manges` : les repas déjà mangés, gardés tels qu'ils ont été servis.
 */
export function planDuJour(cible: Cible, jour: number, semaine: number, g: Gouts, decalages: Record<string, number> = {}, manges: Record<string, RepasServi> = {}): RepasServi[] {
  return PARTS.map((part, c) => {
    const cle = `${semaine}-${jour}-${c}`;
    if (manges[cle]) return manges[cle];
    const valides = platsValides(c, g);
    const prevu = valides[(jour + [0, 0, 2, 1][c] + semaine * 3) % valides.length];
    // « Changer » passe au plat suivant, sans compter deux fois un plat adoré.
    const differents = [...new Set(valides)];
    const plat = differents[(differents.indexOf(prevu) + (decalages[cle] ?? 0)) % differents.length];
    return servir(plat, cible.kcal * part, cible.proteinesG * part, g);
  });
}

export type LigneCourses = { nom: string; quantite: number; unite: Unite; rayon: number };

export function listeDeCourses(cibles: Cible[], semaine: number, g: Gouts, decalages: Record<string, number> = {}, manges: Record<string, RepasServi> = {}): LigneCourses[] {
  const lignes = new Map<string, LigneCourses>();
  cibles.forEach((cible, jour) => {
    planDuJour(cible, jour, semaine, g, decalages, manges).forEach((repas) => repas.ingredients.forEach((i) => {
      const ligne = lignes.get(i.nom) ?? { ...i, quantite: 0, rayon: ALIMENTS[i.nom].rayon };
      ligne.quantite += i.quantite;
      lignes.set(i.nom, ligne);
    }));
  });
  return [...lignes.values()].sort((a, b) => a.rayon - b.rayon || a.nom.localeCompare(b.nom));
}

export function quantiteLisible(quantite: number, unite: Unite, arrondiSuperieur = false): string {
  if (unite === 'u') return !arrondiSuperieur && quantite === 0.5 ? '½' : `× ${Math.max(1, arrondiSuperieur ? Math.ceil(quantite) : quantite).toLocaleString('fr-FR')}`;
  if (quantite >= 1000) return `${(quantite / 1000).toFixed(1).replace('.', ',')} ${unite === 'g' ? 'kg' : 'L'}`;
  return `${Math.round(quantite)} ${unite}`;
}
