import { ENV } from '../api/client';
import type { SessionGardee } from './jeton';

// Web : expo-secure-store n'existe pas dans un navigateur, on utilise localStorage.
// C'est moins protégé (un script de la page peut le lire), acceptable pour l'aperçu de développement.
const CLE = `session-${ENV}`;

export async function lireSession(): Promise<SessionGardee | null> {
  const texte = localStorage.getItem(CLE);
  return texte ? (JSON.parse(texte) as SessionGardee) : null;
}

export async function garderSession(s: SessionGardee): Promise<void> {
  localStorage.setItem(CLE, JSON.stringify(s));
}

export async function oublierSession(): Promise<void> {
  localStorage.removeItem(CLE);
}
