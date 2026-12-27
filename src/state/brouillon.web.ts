import { ENV } from '../api/client';
import type { Brouillon } from './brouillon';

// Web : sessionStorage, vidé à la fermeture de l'onglet. Ces réponses contiennent des données de santé.
const CLE = `inscription-${ENV}`;

export async function lireBrouillon(): Promise<Brouillon | null> {
  const texte = sessionStorage.getItem(CLE);
  return texte ? (JSON.parse(texte) as Brouillon) : null;
}

export async function garderBrouillon(b: Brouillon): Promise<void> {
  sessionStorage.setItem(CLE, JSON.stringify(b));
}

export async function oublierBrouillon(): Promise<void> {
  sessionStorage.removeItem(CLE);
}
