import { LIMITES } from './profil';
import type { Profil } from './types';

// Garde-fou sur le poids cible. Il s'appuie sur l'indice de masse corporelle (IMC = poids / taille²) :
// sous 18,5, l'OMS parle d'insuffisance pondérale. L'IMC ne dit pas tout (muscle, morphologie) :
// il sert seulement à refuser une cible dangereuse, jamais à juger un corps.

export const IMC_MIN = 18.5;
export const IMC_MAX = 35;

type Corps = Pick<Profil, 'age' | 'tailleCm' | 'poidsKg'>;

export const imc = (poidsKg: number, tailleCm: number) => poidsKg / (tailleCm / 100) ** 2;

/** Maigrir n'est pas proposé : poids déjà bas, ou moins de 18 ans (les repères d'adulte ne valent pas en pleine croissance). */
export const perteDeconseillee = (p: Corps) => p.age < 18 || imc(p.poidsKg, p.tailleCm) <= IMC_MIN;

/** Les poids cibles acceptés, en kg entiers. Le poids actuel est toujours accepté. */
export function limitesPoidsCible(p: Corps): readonly [number, number] {
  const m2 = (p.tailleCm / 100) ** 2;
  const bas = perteDeconseillee(p) ? p.poidsKg : Math.min(p.poidsKg, Math.ceil(IMC_MIN * m2));
  const haut = Math.max(p.poidsKg, Math.floor(IMC_MAX * m2));
  return [Math.max(LIMITES.poidsCibleKg[0], bas), Math.min(LIMITES.poidsCibleKg[1], haut)];
}

/** Ramène une cible dans les limites. */
export function poidsCibleSur(p: Corps, cible: number): number {
  const [min, max] = limitesPoidsCible(p);
  return Math.min(max, Math.max(min, cible));
}

/** Le profil avec une cible sans danger : à appliquer dès que le poids, la taille ou l'âge change. */
export const avecCibleSure = <T extends Corps & Pick<Profil, 'poidsCibleKg'>>(p: T): T => ({ ...p, poidsCibleKg: poidsCibleSur(p, p.poidsCibleKg) });

/** Vers qui se tourner. */
const PROFESSIONNEL = 'Parles-en à un médecin ou à un diététicien.';

/** Pourquoi cette cible est refusée, ou `null` si elle convient. */
export function alertePoidsCible(p: Corps, cible: number): string | null {
  const [min, max] = limitesPoidsCible(p);
  if (cible > max) return `On ne peut pas viser plus de ${max} kg pour ta taille : ce serait risqué pour ta santé. ${PROFESSIONNEL}`;
  if (cible >= min) return null;
  if (p.age < 18) return `Avant 18 ans, on ne fixe pas d'objectif de perte de poids : ton corps grandit encore. ${PROFESSIONNEL}`;
  if (perteDeconseillee(p)) return `Ton poids est déjà bas pour ta taille, on ne vise donc pas moins. Si maigrir te préoccupe, ${PROFESSIONNEL.replace('Parles-en', 'parles-en')}`;
  return `On ne peut pas viser moins de ${min} kg pour ta taille : ce serait risqué pour ta santé. ${PROFESSIONNEL}`;
}
