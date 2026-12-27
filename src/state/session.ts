import { ErreurApi, type api } from '../api/client';
import type { SessionGardee } from './jeton';
import { profilRempli, versEtat, type EtatRelu } from './relecture';

// L'ouverture de l'app : retrouver la session gardée, puis relire les données. Aucune erreur ne sort d'ici :
// chaque cas donne une réponse que l'écran sait afficher.

export type ApiLecture = Pick<typeof api, 'lireProfil' | 'lireCarte' | 'lireObjectifs' | 'lireCheckIns' | 'lireSeances'>;
export type Coffre = { lireSession: () => Promise<SessionGardee | null>; oublierSession: () => Promise<void> };

export type Ouverture =
  | { cas: 'sans-compte' }
  | { cas: 'expiree'; email: string }
  | { cas: 'injoignable' }
  /** `donnees` est `null` pour un compte dont le profil n'a jamais été rempli. */
  | { cas: 'ouverte'; session: SessionGardee; donnees: EtatRelu | null };

/** Relit tout le compte. `null` si son profil n'a jamais été rempli. */
export async function relire(lecture: ApiLecture, jeton: string, maintenant?: Date): Promise<EtatRelu | null> {
  const [profil, carte, objectifs, checkins, seances] = await Promise.all([
    lecture.lireProfil(jeton), lecture.lireCarte(jeton), lecture.lireObjectifs(jeton), lecture.lireCheckIns(jeton), lecture.lireSeances(jeton),
  ]);
  return profilRempli(profil) ? versEtat({ profil, carte, objectifs, checkins, seances }, maintenant) : null;
}

export async function ouvrirSession(coffre: Coffre, lecture: ApiLecture, maintenant?: Date): Promise<Ouverture> {
  // Coffre illisible (téléphone restauré, stockage bloqué) : on repart sans compte plutôt que de planter.
  const session = await coffre.lireSession().catch(() => null);
  if (!session) return { cas: 'sans-compte' };
  try {
    return { cas: 'ouverte', session, donnees: await relire(lecture, session.jeton, maintenant) };
  } catch (err) {
    if (err instanceof ErreurApi && err.statut === 401) {
      await coffre.oublierSession().catch(() => undefined);
      return { cas: 'expiree', email: session.email };
    }
    // Pas de réseau, serveur éteint ou en panne : on garde le jeton pour réessayer.
    return { cas: 'injoignable' };
  }
}
