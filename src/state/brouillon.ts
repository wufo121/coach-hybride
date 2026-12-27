import * as SecureStore from 'expo-secure-store';

import { ENV } from '../api/client';

/** L'inscription en cours, gardée sur l'appareil pour reprendre là où on s'est arrêté. Effacée dès que le plan est créé. */
export type Brouillon = { reponses: unknown; ecran: string; avatar: unknown };

const CLE = `inscription-${ENV}`;

// Téléphone : trousseau chiffré, comme la session (jeton.ts). Version web : brouillon.web.ts.

export async function lireBrouillon(): Promise<Brouillon | null> {
  const texte = await SecureStore.getItemAsync(CLE);
  return texte ? (JSON.parse(texte) as Brouillon) : null;
}

export const garderBrouillon = (b: Brouillon) => SecureStore.setItemAsync(CLE, JSON.stringify(b));

export const oublierBrouillon = () => SecureStore.deleteItemAsync(CLE);
