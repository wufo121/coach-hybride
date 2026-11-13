// Toutes les requêtes vers le backend passent par ce fichier.
// L'adresse vient de EXPO_PUBLIC_API_URL (fichier .env). Sans adresse, l'app fonctionne en local, sans compte.

const BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

export const apiDisponible = BASE.length > 0;

/** Environnement choisi par `npm run dev` ou `npm run prod` (voir scripts/env.js). */
export const ENV: 'dev' | 'prod' = process.env.EXPO_PUBLIC_ENV === 'prod' ? 'prod' : 'dev';

export class ErreurApi extends Error {
  constructor(public statut: number, message: string) {
    super(message);
  }
}

async function appel<T>(chemin: string, options: { methode?: string; corps?: unknown; jeton?: string | null } = {}): Promise<T> {
  if (!apiDisponible) throw new ErreurApi(0, "Adresse du backend manquante (EXPO_PUBLIC_API_URL)");
  let reponse: Response;
  try {
    reponse = await fetch(BASE + chemin, {
      method: options.methode ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.jeton ? { Authorization: `Bearer ${options.jeton}` } : {}),
      },
      body: options.corps === undefined ? undefined : JSON.stringify(options.corps),
    });
  } catch {
    throw new ErreurApi(0, 'Serveur injoignable. Vérifie que le backend tourne et que le téléphone est sur le même Wi-Fi.');
  }
  if (reponse.status === 204) return undefined as T;
  const donnees = await reponse.json().catch(() => ({}));
  if (!reponse.ok) throw new ErreurApi(reponse.status, typeof donnees.detail === 'string' ? donnees.detail : 'Requête refusée');
  return donnees as T;
}

export const api = {
  inscription: (email: string, motDePasse: string) =>
    appel<{ jeton: string }>('/auth/inscription', { methode: 'POST', corps: { email, mot_de_passe: motDePasse } }),
  connexion: (email: string, motDePasse: string) =>
    appel<{ jeton: string }>('/auth/connexion', { methode: 'POST', corps: { email, mot_de_passe: motDePasse } }),
  majProfil: (jeton: string, corps: Record<string, unknown>) => appel('/moi', { methode: 'PATCH', corps, jeton }),
  envoyerCheckIn: (jeton: string, corps: Record<string, unknown>) => appel('/checkins', { methode: 'PUT', corps, jeton }),
  envoyerSeance: (jeton: string, corps: Record<string, unknown>) => appel('/seances', { methode: 'POST', corps, jeton }),
  creerObjectif: (jeton: string, corps: { libelle: string; type: string; jours: number }) =>
    appel<{ id: number }>('/objectifs', { methode: 'POST', corps, jeton }),
  supprimerObjectif: (jeton: string, id: number) => appel<void>(`/objectifs/${id}`, { methode: 'DELETE', jeton }),
  supprimerCompte: (jeton: string) => appel<void>('/moi', { methode: 'DELETE', jeton }),
};
