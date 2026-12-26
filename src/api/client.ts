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

/** Au-delà, on considère le serveur injoignable : l'app ne doit pas attendre indéfiniment. */
const DELAI_MAX_MS = 10_000;

async function appel<T>(chemin: string, options: { methode?: string; corps?: unknown; jeton?: string | null } = {}): Promise<T> {
  if (!apiDisponible) throw new ErreurApi(0, "Adresse du backend manquante (EXPO_PUBLIC_API_URL)");
  let reponse: Response;
  const arret = new AbortController();
  const minuterie = setTimeout(() => arret.abort(), DELAI_MAX_MS);
  try {
    reponse = await fetch(BASE + chemin, {
      method: options.methode ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.jeton ? { Authorization: `Bearer ${options.jeton}` } : {}),
      },
      body: options.corps === undefined ? undefined : JSON.stringify(options.corps),
      signal: arret.signal,
    });
  } catch {
    throw new ErreurApi(0, 'Serveur injoignable. Vérifie que le backend tourne et que le téléphone est sur le même Wi-Fi.');
  } finally {
    clearTimeout(minuterie);
  }
  if (reponse.status === 204) return undefined as T;
  const donnees = await reponse.json().catch(() => ({}));
  if (!reponse.ok) throw new ErreurApi(reponse.status, typeof donnees.detail === 'string' ? donnees.detail : 'Requête refusée');
  return donnees as T;
}

// Ce que le backend renvoie (backend/app/models.py). La traduction vers l'état de l'app est dans src/state/relecture.ts.
export type ProfilApi = {
  prenom: string; age: number; sexe: string; taille_cm: number; poids_kg: number; poids_cible_kg: number;
  seances_par_semaine: number; lieu: string; materiel_maison: string[]; zones_sensibles: string[]; en_parallele: string[];
  case_actuelle: number;
};
export type CarteApi = {
  jour: string; case_actuelle: number; efforts_case: string[]; cases_sautees: number[]; points: number; bilan_vu: number | null;
  course: Record<string, unknown> | null; objectif_course: Record<string, unknown> | null;
  suivi: Record<string, unknown>; records: Record<string, unknown>;
};
export type ObjectifApi = { id: number; libelle: string; jours: number; case_depart: number; case_cible: number };
export type CheckInApi = { jour: string; sommeil: number; courbatures: number; douleur: number; stress: number; zone_douleur: string | null };
export type SeanceApi = {
  jour: string; seance_prevue: string | null; seance_faite: string; type: string; duree_min: number; difficulte: number;
  points_effort: number; km: number | null; denivele_m: number | null;
};

export const api = {
  inscription: (email: string, motDePasse: string) =>
    appel<{ jeton: string }>('/auth/inscription', { methode: 'POST', corps: { email, mot_de_passe: motDePasse } }),
  connexion: (email: string, motDePasse: string) =>
    appel<{ jeton: string }>('/auth/connexion', { methode: 'POST', corps: { email, mot_de_passe: motDePasse } }),
  lireProfil: (jeton: string) => appel<ProfilApi>('/moi', { jeton }),
  lireCarte: (jeton: string) => appel<CarteApi | null>('/carte', { jeton }),
  lireObjectifs: (jeton: string) => appel<ObjectifApi[]>('/objectifs', { jeton }),
  lireCheckIns: (jeton: string) => appel<CheckInApi[]>('/checkins', { jeton }),
  lireSeances: (jeton: string) => appel<SeanceApi[]>('/seances', { jeton }),
  enregistrerCarte: (jeton: string, corps: CarteApi) => appel('/carte', { methode: 'PUT', corps, jeton }),
  majProfil: (jeton: string, corps: Record<string, unknown>) => appel('/moi', { methode: 'PATCH', corps, jeton }),
  envoyerCheckIn: (jeton: string, corps: Record<string, unknown>) => appel('/checkins', { methode: 'PUT', corps, jeton }),
  envoyerSeance: (jeton: string, corps: Record<string, unknown>) => appel('/seances', { methode: 'POST', corps, jeton }),
  creerObjectif: (jeton: string, corps: { libelle: string; type: string; jours: number }) =>
    appel<{ id: number }>('/objectifs', { methode: 'POST', corps, jeton }),
  supprimerObjectif: (jeton: string, id: number) => appel<void>(`/objectifs/${id}`, { methode: 'DELETE', jeton }),
  supprimerCompte: (jeton: string) => appel<void>('/moi', { methode: 'DELETE', jeton }),
};
