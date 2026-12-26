// L'avatar : ce qu'on peut choisir, et ce qu'on gagne en avançant sur le parcours.
// Les noms seulement. Les couleurs sont dans constants/couleurs.ts, le dessin dans components/ui/avatar/dessin.ts.

import { semaineDeLaCase } from './rythme';
import { etatRavito, ravitosAllumes } from './sentier';

const COULEURS = { bleu: 'Bleu', nuit: 'Nuit', corail: 'Corail', citron: 'Citron', menthe: 'Menthe', lilas: 'Lilas', rose: 'Rose', blanc: 'Blanc', noir: 'Noir', sable: 'Sable' } as const;

/** Toutes les parties de l'avatar, avec leurs choix (identifiant : nom affiché). Le premier choix est toujours libre. */
export const CATALOGUE = {
  peau: { porcelaine: 'Porcelaine', claire: 'Claire', doree: 'Dorée', mate: 'Mate', brune: 'Brune', ebene: 'Ébène' },
  corps: { moyen: 'Moyen', fin: 'Fin', costaud: 'Costaud' },
  yeux: { ronds: 'Ronds', cils: 'Avec cils', plisses: 'Plissés' },
  iris: { marron: 'Marron', noir: 'Noirs', bleu: 'Bleus', vert: 'Verts', gris: 'Gris' },
  sourcils: { droits: 'Droits', epais: 'Épais', fins: 'Fins' },
  bouche: { sourire: 'Sourire', dents: 'Grand sourire', coin: 'En coin' },
  barbe: { aucune: 'Sans', trois_jours: 'Trois jours', moustache: 'Moustache', bouc: 'Bouc', pleine: 'Pleine' },
  coiffure: {
    court: 'Court', degrade: 'Dégradé', meche: 'Mèche', boucles: 'Boucles', afro: 'Afro', carre: 'Carré',
    long: 'Long', queue: 'Queue de cheval', chignon: 'Chignon', tresses: 'Tresses', rase: 'Rasé', chauve: 'Chauve',
  },
  cheveux: { brun: 'Brun', noir: 'Noir', chatain: 'Châtain', blond: 'Blond', roux: 'Roux', gris: 'Gris', bleu: 'Bleu', rose: 'Rose' },
  tete: { rien: 'Rien', bandeau: 'Bandeau', casquette: 'Casquette', visiere: 'Visière', bonnet: 'Bonnet', laurier: 'Lauriers' },
  tete_couleur: COULEURS,
  lunettes: { aucune: 'Sans', rondes: 'Rondes', carrees: 'Carrées', soleil: 'Soleil', masque: 'Masque' },
  haut: { tshirt: 'T-shirt', debardeur: 'Débardeur', brassiere: 'Brassière', sweat: 'Sweat', veste: 'Veste', maillot: 'Maillot' },
  haut_couleur: COULEURS,
  bas: { short: 'Short', legging: 'Legging', jogging: 'Jogging', cuissard: 'Cuissard' },
  bas_couleur: COULEURS,
  chaussures: { running: 'Running', montantes: 'Montantes', carbone: 'Plaque carbone' },
  chaussures_couleur: COULEURS,
  accessoire: { aucun: 'Sans', montre: 'Montre', ecouteurs: 'Écouteurs', casque: 'Casque audio', gilet: 'Gilet de trail', medaille: 'Médaille', cape: 'Cape' },
} as const;

export type Partie = keyof typeof CATALOGUE;
export type Avatar = { [K in Partie]: keyof (typeof CATALOGUE)[K] };

export const AVATAR_DEPART: Avatar = {
  peau: 'doree', corps: 'moyen', yeux: 'ronds', iris: 'marron', sourcils: 'droits', bouche: 'sourire', barbe: 'aucune', coiffure: 'meche', cheveux: 'brun',
  tete: 'bandeau', tete_couleur: 'blanc', lunettes: 'aucune', haut: 'tshirt', haut_couleur: 'bleu', bas: 'short', bas_couleur: 'nuit',
  chaussures: 'running', chaussures_couleur: 'corail', accessoire: 'montre',
};

/** Les pièces à gagner, dans l'ordre : chacune demande un nombre de ravitos allumés. Tout le reste est libre dès le départ. */
export const RECOMPENSES: readonly { ravitos: number; partie: Partie; choix: string; nom: string }[] = [
  { ravitos: 1, partie: 'lunettes', choix: 'soleil', nom: 'Lunettes de soleil' },
  { ravitos: 2, partie: 'haut', choix: 'maillot', nom: 'Maillot de course' },
  { ravitos: 3, partie: 'tete', choix: 'bonnet', nom: 'Bonnet' },
  { ravitos: 4, partie: 'accessoire', choix: 'casque', nom: 'Casque audio' },
  { ravitos: 5, partie: 'chaussures', choix: 'carbone', nom: 'Chaussures carbone' },
  { ravitos: 6, partie: 'accessoire', choix: 'gilet', nom: 'Gilet de trail' },
  { ravitos: 8, partie: 'lunettes', choix: 'masque', nom: 'Masque de course' },
  { ravitos: 10, partie: 'accessoire', choix: 'medaille', nom: 'Médaille' },
  { ravitos: 12, partie: 'tete', choix: 'laurier', nom: 'Couronne de lauriers' },
  { ravitos: 16, partie: 'accessoire', choix: 'cape', nom: 'Cape' },
];

export type Recompense = (typeof RECOMPENSES)[number];
export const nomDuChoix = (partie: Partie, choix: string) => (CATALOGUE[partie] as Record<string, string>)[choix] ?? '';

/** Combien de ravitos allumés il faut pour porter ce choix. 0 : libre dès le départ. */
export const ravitosPour = (partie: Partie, choix: string) => RECOMPENSES.find((r) => r.partie === partie && r.choix === choix)?.ravitos ?? 0;

/** La prochaine pièce à gagner, ou `null` quand tout est gagné. */
export const prochaineRecompense = (ravitos: number): Recompense | null => RECOMPENSES.find((r) => r.ravitos > ravitos) ?? null;

/** Les pièces gagnées en passant de `avant` à `apres` ravitos allumés. */
export const recompensesGagnees = (avant: number, apres: number) => RECOMPENSES.filter((r) => r.ravitos > avant && r.ravitos <= apres);

/** Relit un avatar enregistré. Une partie absente ou inconnue (ancienne version de l'app) reprend celle de départ. */
export function lireAvatar(brut: unknown): Avatar {
  const recu = (typeof brut === 'object' && brut !== null ? brut : {}) as Record<string, unknown>;
  const parties = (Object.keys(CATALOGUE) as Partie[]).map((p) => {
    const choix = recu[p];
    return [p, typeof choix === 'string' && Object.hasOwn(CATALOGUE[p], choix) ? choix : AVATAR_DEPART[p]];
  });
  return Object.fromEntries(parties) as Avatar;
}

/** Un avatar au hasard, avec seulement des pièces déjà disponibles. `hasard` donne un nombre entre 0 et 1 (exclu). */
export function avatarAuHasard(ravitos: number, hasard: () => number = Math.random): Avatar {
  const parties = (Object.keys(CATALOGUE) as Partie[]).map((p) => {
    const choix = Object.keys(CATALOGUE[p]).filter((c) => ravitosPour(p, c) <= ravitos);
    return [p, choix[Math.floor(hasard() * choix.length)]];
  });
  return Object.fromEntries(parties) as Avatar;
}

/**
 * Ce qu'on gagne au ravito d'une semaine à venir, si toutes les cases d'ici là sont faites.
 * `null` : rien à ce ravito, il est déjà passé, ou une case de la semaine en cours a été sautée.
 */
export function recompenseDuRavito(semaine: number, casesParSemaine: number, caseActuelle: number, casesSautees: number[]): Recompense | null {
  if (etatRavito(semaine, casesParSemaine, caseActuelle, casesSautees) !== 'avenir') return null;
  const enCours = semaineDeLaCase(caseActuelle, casesParSemaine);
  const perdue = casesSautees.some((c) => semaineDeLaCase(c, casesParSemaine) === enCours);
  if (perdue && semaine === enCours) return null;
  const rang = ravitosAllumes(casesParSemaine, caseActuelle, casesSautees) + (semaine - enCours) + (perdue ? 0 : 1);
  return RECOMPENSES.find((r) => r.ravitos === rang) ?? null;
}
