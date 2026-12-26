import * as SecureStore from 'expo-secure-store';

import { ENV } from '../api/client';

/** Ce qu'on garde sur l'appareil pour rester connecté. Les données de santé, elles, restent sur le serveur. */
export type SessionGardee = { jeton: string; email: string };

/** Une session par environnement : un jeton de dev n'est pas valable en prod. */
const CLE = `session-${ENV}`;

// Téléphone : trousseau chiffré du système (Keychain sur iPhone, Keystore sur Android). Version web : jeton.web.ts.

export async function lireSession(): Promise<SessionGardee | null> {
  const texte = await SecureStore.getItemAsync(CLE);
  return texte ? (JSON.parse(texte) as SessionGardee) : null;
}

export const garderSession = (s: SessionGardee) => SecureStore.setItemAsync(CLE, JSON.stringify(s));

export const oublierSession = () => SecureStore.deleteItemAsync(CLE);
