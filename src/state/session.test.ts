import { afterEach, describe, expect, it, vi } from 'vitest';

import { ErreurApi } from '../api/client';
import { ouvrirSession, type ApiLecture } from './session';

const PROFIL = {
  prenom: 'Antoine', age: 25, sexe: 'Homme', taille_cm: 180, poids_kg: 75, poids_cible_kg: 73, seances_par_semaine: 4, lieu: 'Maison',
  materiel_maison: [], zones_sensibles: [], en_parallele: [], case_actuelle: 5,
};
const lecture = (partiel: Partial<ApiLecture> = {}): ApiLecture => ({
  lireProfil: async () => PROFIL, lireCarte: async () => null, lireObjectifs: async () => [], lireCheckIns: async () => [], lireSeances: async () => [], ...partiel,
});
/** Un stockage en mémoire : le même sert à deux « ouvertures » de l'app. */
const coffre = (session: { jeton: string; email: string } | null) => {
  let gardee = session;
  return { lireSession: async () => gardee, oublierSession: async () => { gardee = null; } };
};
const SESSION = { jeton: 'abc', email: 'antoine@exemple.fr' };

describe('ouverture de l\'app', () => {
  it('sans session gardée, ne contacte pas le serveur', async () => {
    const lireProfil = vi.fn();
    expect(await ouvrirSession(coffre(null), lecture({ lireProfil }))).toEqual({ cas: 'sans-compte' });
    expect(lireProfil).not.toHaveBeenCalled();
  });
  it('reste connecté sur la bonne case', async () => {
    const o = await ouvrirSession(coffre(SESSION), lecture());
    expect(o).toMatchObject({ cas: 'ouverte', session: SESSION, donnees: { caseActuelle: 5, profil: { prenom: 'Antoine' } } });
  });
  it('un compte jamais rempli passe par le démarrage', async () => {
    expect(await ouvrirSession(coffre(SESSION), lecture({ lireProfil: async () => ({ ...PROFIL, prenom: '' }) }))).toMatchObject({ cas: 'ouverte', donnees: null });
  });
  it('jeton expiré : l\'oublie et garde l\'e-mail pour se reconnecter', async () => {
    const c = coffre(SESSION);
    const refus = lecture({ lireSeances: async () => { throw new ErreurApi(401, 'Connexion requise'); } });
    expect(await ouvrirSession(c, refus)).toEqual({ cas: 'expiree', email: SESSION.email });
    expect(await c.lireSession()).toBeNull();
  });
  it.each([0, 500])('serveur injoignable ou en panne (%i) : garde le jeton, puis réessaie', async (statut) => {
    const c = coffre(SESSION);
    expect(await ouvrirSession(c, lecture({ lireProfil: async () => { throw new ErreurApi(statut, 'Panne'); } }))).toEqual({ cas: 'injoignable' });
    expect((await ouvrirSession(c, lecture())).cas).toBe('ouverte');
  });
  it('stockage illisible : l\'app s\'ouvre quand même', async () => {
    const casse = { lireSession: async () => { throw new Error('coffre'); }, oublierSession: async () => undefined };
    expect(await ouvrirSession(casse, lecture())).toEqual({ cas: 'sans-compte' });
  });
});

describe('client', () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.resetModules(); });
  it('abandonne un serveur qui ne répond jamais', async () => {
    vi.useFakeTimers();
    vi.stubEnv('EXPO_PUBLIC_API_URL', 'http://serveur.test');
    vi.stubGlobal('fetch', (_: string, { signal }: { signal: AbortSignal }) => new Promise((_ok, non) => { signal.addEventListener('abort', () => non(new Error('abandon'))); }));
    vi.resetModules();
    const { api } = await import('../api/client');
    const attente = expect(api.lireProfil('abc')).rejects.toMatchObject({ statut: 0 });
    await vi.advanceTimersByTimeAsync(10_000);
    await attente;
  });
});
