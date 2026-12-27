import type { ObjectifCarte } from './carte';

// Le grand voyage : une route sans fin, mesurée en bornes. On ne repart jamais du début.
// 1. Une semaine tenue = 100 bornes, quel que soit le nombre de séances choisi. Chaque séance en vaut une part égale :
//    ni la durée ni la difficulté ne changent la distance, donc en faire plus ne fait pas avancer plus vite.
// 2. Une version courte, une séance allégée ou une récup compte comme les autres : se ménager ne fait pas perdre de route.
// 3. Un ravito de bienvenue à la borne 25 (dès la 1re ou la 2e séance), puis un toutes les 100 bornes. Toutes les 200, un nouveau décor.
// 4. Un objectif est une ville-étape. Une fois atteinte, elle reste sur la route, et le suivant part de là où on est.
// Le plafond de la semaine est dans rythme.ts.

export const BORNES_PAR_SEMAINE = 100;
export const BORNES_PAR_DECOR = 200;
/** Le ravito de bienvenue : la première récompense ne doit pas se faire attendre. */
export const PREMIER_RAVITO = 25;

/** La part de route d'une séance, pour un plan de `efforts` séances par semaine. */
export const bornesParSeance = (efforts: number) => BORNES_PAR_SEMAINE / Math.max(1, efforts);

/** Avance d'une séance. L'arrondi évite les restes : 6 séances de 16,67 bornes font bien 100. */
export function avancer(bornes: number, efforts: number): number {
  const b = bornes + bornesParSeance(efforts);
  const entier = Math.round(b);
  return Math.abs(b - entier) < 0.02 ? entier : Math.round(b * 1000) / 1000;
}

/** Séances à faire pour parcourir cette distance. */
export const seancesPourAtteindre = (distance: number, efforts: number) => Math.max(0, Math.ceil(distance / bornesParSeance(efforts) - 0.01));

/** Nombre de ravitos atteints depuis le départ. */
export const ravitosAtteints = (bornes: number) => (bornes < PREMIER_RAVITO ? 0 : 1 + Math.floor(bornes / BORNES_PAR_SEMAINE));

/** La borne du ravito numéro `n` (1 : celui de bienvenue). */
export const borneDuRavito = (n: number) => (n <= 1 ? PREMIER_RAVITO : (n - 1) * BORNES_PAR_SEMAINE);

/** Bornes avant le prochain ravito (100 quand on vient d'en atteindre un). */
export const avantRavito = (bornes: number) => borneDuRavito(ravitosAtteints(bornes) + 1) - bornes;

/** Vrai quand on vient d'arriver à un ravito. */
export const auRavito = (bornes: number) => bornes > 0 && bornes === borneDuRavito(ravitosAtteints(bornes));

/** Les paysages, dans l'ordre de la route. L'indice sert aussi à choisir l'image (BANDES dans constants/images.ts). */
export const PAYSAGES = ['Le parc', 'La ville', 'La plage', 'La forêt', 'La neige', 'Le stade'] as const;
/** Quand on retrouve un paysage, la lumière a changé : ce n'est pas un retour au début. */
const LUMIERES = ['', 'au couchant', 'la nuit', 'à l\'aube'] as const;

/** Le numéro du décor à cette borne (0 : le premier). Il ne fait que monter. */
export const decorA = (bornes: number) => Math.floor(Math.max(0, bornes) / BORNES_PAR_DECOR);

/** Ce qu'il faut pour dessiner et nommer un décor. */
export function decrireDecor(decor: number): { paysage: number; lumiere: number; nom: string } {
  const paysage = decor % PAYSAGES.length;
  const lumiere = Math.floor(decor / PAYSAGES.length) % LUMIERES.length;
  return { paysage, lumiere, nom: `${PAYSAGES[paysage]} ${LUMIERES[lumiere]}`.trim() };
}

/** Bornes avant le prochain décor. */
export const avantDecor = (bornes: number) => (decorA(bornes) + 1) * BORNES_PAR_DECOR - bornes;

/** Un objectif est atteint quand on arrive à sa ville. */
export const estAtteint = (o: ObjectifCarte, bornes: number) => bornes >= o.borneCible;

export type Ville = { borne: number; objectifs: ObjectifCarte[]; atteinte: boolean };
/** En dessous de cette distance, deux objectifs partagent la même ville. */
const MEME_VILLE = 15;

/** Les villes-étapes, dans l'ordre de la route. */
export function villesEtapes(objectifs: ObjectifCarte[], bornes: number): Ville[] {
  const villes: Ville[] = [];
  for (const o of [...objectifs].sort((a, b) => a.borneCible - b.borneCible)) {
    const v = villes[villes.length - 1];
    if (v && o.borneCible - v.borne < MEME_VILLE && v.atteinte === estAtteint(o, bornes)) v.objectifs.push(o);
    else villes.push({ borne: o.borneCible, objectifs: [o], atteinte: estAtteint(o, bornes) });
  }
  return villes;
}

/** Le lendemain de la course, elle est derrière soi même s'il restait de la route : la ville est posée là où on est. */
export function rangerCourse(objectifs: ObjectifCarte[], dateCourse: string | undefined, aujourdhui: string, bornes: number): ObjectifCarte[] {
  if (!dateCourse || aujourdhui <= dateCourse) return objectifs;
  return objectifs.map((o) => (o.id === 'course' && !estAtteint(o, bornes)
    ? { ...o, borneDepart: Math.min(o.borneDepart, bornes), borneCible: bornes } : o));
}
