import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { api, ENV, ErreurApi } from '@/api/client';
import {
  adapterSeance, apresCheckIn, blocage as calculerBlocage, casesParSemaine, donneesDemo, effortsRestants, etapeDeLaCase, jourDeLaSemaine,
  libelleCourse, SEANCES, apresSeance, calculerFeu, GOUTS_PAR_DEFAUT, joursAvantCourse, maxEstime,
  avancerJours, dateLocale, joursEcoules,
  ajusterSeance, apresCase, peutSauter, rangMonte, rangPour, bilanSemaines, commencerPause, conseilFeuRouge, JOURS_REPRISE, prochainObjectif, RECUP, reprendre, type Format,
  nouveauSuivi, placerObjectif, pointsEffort, ratioDuSuivi,
  AVATAR_DEPART, type Avatar, type CheckIn, type Etape, type Feu, type Gouts, type IdSeance, type ObjectifCarte, type Profil, type Seance, type Suivi,
} from '@/core';

import { garderSession, lireSession, oublierSession } from './jeton';
import { cartePourApi, detailCourse, jourAffiche, type EntreeHistorique } from './relecture';
import { ouvrirSession, relire } from './session';

// L'état de l'app, en mémoire. Les écrans le lisent avec useApp() et le modifient par les actions.
// Quand un compte est connecté, chaque action importante est aussi envoyée au backend, et tout est relu à l'ouverture (session.ts).

export type SerieFaite = { exercice: string; reps: number; chargeKg: number; cle?: 'squat' | 'couche' };

/** Ce que l'app affiche à l'ouverture : on relit le compte, un problème empêche de le relire, ou tout est prêt. */
export type PhaseOuverture = 'chargement' | 'injoignable' | 'expiree' | 'prete';

type Etat = {
  ouverture: PhaseOuverture;
  profil: Profil | null;
  checkin: CheckIn | null;
  caseActuelle: number;
  objectifs: ObjectifCarte[];
  /** La séance affichée (adaptée au feu) et l'effort du plan qu'elle remplace. */
  seanceEnCours: IdSeance | null;
  effortEnCours: IdSeance | null;
  /** Efforts déjà faits dans la case actuelle (une case double en demande 2). */
  effortsCase: IdSeance[];
  /** Efforts faits aujourd'hui (au plus 2, voir src/core/rythme.ts). */
  faitsAujourdhui: { id: IdSeance; points: number }[];
  /** « Pas envie » aujourd'hui : rien ne bouge, la case attend. */
  repos: boolean;
  /** Format de la séance en cours (version courte, reprise) ; `recupEnCours` : une récup, qui ne fait pas avancer la carte. */
  format: Format;
  recupEnCours: boolean;
  /** Une récup faite aujourd'hui valide la journée. */
  recupDuJour: boolean;
  /** Semaine du plan dont le bilan a déjà été vu (il ne s'affiche qu'une fois). */
  bilanVu: number | null;
  /** Total des points d'effort : ils font monter de rang (src/core/rang.ts) et ne se perdent jamais. */
  points: number;
  /** Cases sautées (pas de séance, pas de points) : grises sur la carte. */
  casesSautees: number[];
  /** Série de jours, effort de la semaine et charge passée (voir src/core/journee.ts). */
  suivi: Suivi;
  /** Jour auquel correspond cet état, `suivi` compris (AAAA-MM-JJ) : comparé à aujourd'hui pour savoir combien de jours ont passé. */
  jour: string;
  historique: EntreeHistorique[];
  records: { squat: number; couche: number };
  /** Ses choix d'apparence (src/core/avatar.ts). */
  avatar: Avatar;
  gouts: Gouts | null;
  decalages: Record<string, number>;
  manges: Record<string, boolean>;
  coches: Record<string, boolean>;
  jeton: string | null;
  email: string | null;
  messageSync: string | null;
};

const DEPART: Etat = {
  ouverture: 'prete', jour: dateLocale(new Date()),
  profil: null, checkin: null, caseActuelle: 0, objectifs: [], seanceEnCours: null, effortEnCours: null, effortsCase: [], faitsAujourdhui: [], repos: false,
  format: 'normal', recupEnCours: false, recupDuJour: false, bilanVu: null, points: 0, casesSautees: [],
  suivi: nouveauSuivi(), historique: [], records: { squat: 0, couche: 0 }, avatar: AVATAR_DEPART,
  gouts: null, decalages: {}, manges: {}, coches: {}, jeton: null, email: null, messageSync: null,
};

/** Avance de `jours` jours : la journée repart de zéro et le suivi applique chaque jour écoulé. */
const passerJours = (e: Etat, jours: number): Etat => ({
  ...e, checkin: null, faitsAujourdhui: [], repos: false, recupDuJour: false, manges: {}, suivi: avancerJours(e.suivi, jours, JOURS_REPRISE),
});

/**
 * Met l'état à la date d'aujourd'hui. Une séance commencée avant minuit compte pour le jour où elle a commencé :
 * tant qu'elle est ouverte, on attend.
 */
function rattraperJours(e: Etat): Etat {
  if (!e.profil || e.seanceEnCours) return e;
  const maintenant = new Date();
  const jours = joursEcoules(e.jour, maintenant);
  return jours > 0 ? { ...passerJours(e, jours), jour: dateLocale(maintenant) } : e;
}

export type FinDeSeance = { dureeMin: number; difficulte: number; km?: number; denivele?: number; series?: SerieFaite[] };

/** Les envois partent un par un, dans l'ordre des actions : le serveur finit toujours sur le dernier état. */
let file: Promise<unknown> = Promise.resolve();

/** Envoie au backend en arrière-plan : l'app ne bloque jamais sur le réseau. */
function envoyerAuServeur(jeton: string, action: (jeton: string) => Promise<unknown>, maj: (f: (e: Etat) => Etat) => void) {
  file = file
    .then(() => action(jeton))
    .then(() => maj((e) => (e.jeton === jeton ? { ...e, messageSync: 'Synchronisé' } : e)))
    .catch((err: unknown) => maj((e) => {
      if (e.jeton !== jeton) return e;
      // Jeton refusé en cours d'usage : on garde ce qui est à l'écran, il faut juste se reconnecter.
      if (err instanceof ErreurApi && err.statut === 401) return { ...e, jeton: null, messageSync: SESSION_EXPIREE };
      return { ...e, messageSync: err instanceof ErreurApi ? err.message : 'Erreur de synchronisation' };
    }));
}

const SESSION_EXPIREE = "Ta session a expiré : reconnecte-toi. Ta dernière action n'a pas été enregistrée sur le serveur.";

function fabriquer(etat: Etat, maj: (f: (e: Etat) => Etat) => void) {
  const { profil, checkin, caseActuelle } = etat;
  /** `null` tant qu'il n'y a pas une semaine complète d'historique. */
  const ratio = ratioDuSuivi(etat.suivi);
  const feu: Feu | null = checkin ? calculerFeu(checkin, { ratio: ratio ?? 1 }) : null;
  // La case actuelle : 1 ou 2 efforts, et ce qu'il en reste à faire.
  const etape: Etape | null = profil ? etapeDeLaCase(profil, caseActuelle) : null;
  const restants: IdSeance[] = etape ? effortsRestants(etape, etat.effortsCase) : [];
  const nParSemaine = profil ? casesParSemaine(profil) : 1;
  const modeDev = ENV === 'dev';
  /** Pourquoi on ne peut pas faire d'effort maintenant (`null` si on peut). Le mode dev l'ignore. */
  const blocage = profil && !modeDev
    ? calculerBlocage({ caseActuelle, casesParSemaine: nParSemaine, semaine: etat.suivi.semaine, effortsDuJour: etat.faitsAujourdhui.length })
    : null;
  const adapter = (id: IdSeance) => (feu ? adapterSeance(id, feu.niveau) ?? SEANCES[id] : SEANCES[id]);
  // Les aléas : pause (rien à faire), reprise (séances à 70 %), feu rouge (récup ou repos, la case attend).
  const enPause = etat.suivi.pause > 0;
  const enReprise = etat.suivi.reprise > 0;
  const formatNormal: Format = enReprise ? 'reprise' : 'normal';
  const feuRouge = feu?.niveau === 'rouge' ? conseilFeuRouge(checkin?.douleur ?? 0) : null;
  const seancePrevue: Seance | null = restants[0] ? SEANCES[restants[0]] : null;
  const seanceDuJour: Seance | null = blocage || enPause || feuRouge || !restants[0] ? null : ajusterSeance(adapter(restants[0]), formatNormal);
  // Le bilan des semaines passées : une fois par semaine, et seulement s'il a quelque chose à dire.
  const objectifCourse = etat.objectifs.find((o) => o.id === 'course') ?? null;
  const bilan = profil && etat.bilanVu !== etat.suivi.semaine
    ? bilanSemaines({
      casesPassees: etat.suivi.casesPassees, casesParSemaine: nParSemaine, seancesParSemaine: profil.seancesParSemaine,
      casesAvantCourse: objectifCourse ? objectifCourse.caseCible - caseActuelle : null,
      joursAvantCourse: profil.course ? joursAvantCourse(profil.course.date) : null,
    })
    : null;

  const envoyer = (action: (jeton: string) => Promise<unknown>) => {
    if (etat.jeton) envoyerAuServeur(etat.jeton, action, maj);
  };

  const profilPourApi = (p: Profil) => ({
    prenom: p.prenom, age: p.age, sexe: p.sexe, taille_cm: p.tailleCm, poids_kg: p.poidsKg, poids_cible_kg: p.poidsCibleKg,
    seances_par_semaine: p.seancesParSemaine, lieu: p.lieu, materiel_maison: p.materielMaison,
    zones_sensibles: p.zonesSensibles, en_parallele: p.enParallele, consentement_sante: true,
  });

  const checkinPourApi = (c: CheckIn) => {
    const f = calculerFeu(c, { ratio: ratio ?? 1 });
    return { jour: dateLocale(new Date()), sommeil: c.sommeil, courbatures: c.courbatures, douleur: c.douleur, stress: c.stress, zone_douleur: c.zoneDouleur ?? null, feu: f.niveau, raison: f.raison };
  };
  // On garde l'id donné par le serveur pour pouvoir supprimer l'objectif plus tard.
  const creerObjectif = (jeton: string, o: ObjectifCarte) => api.creerObjectif(jeton, { libelle: o.libelle, type: o.type ?? 'course', jours: o.jours }).then(({ id }) =>
    maj((e) => ({ ...e, objectifs: e.objectifs.map((x) => (x.id === o.id ? { ...x, idServeur: id } : x)) })));
  /** Un compte sans données reçoit ce qui est déjà dans l'app (sauf les séances faites avant de créer le compte). */
  const remplirCompte = async (jeton: string) => {
    if (!profil) return;
    await api.majProfil(jeton, profilPourApi(profil));
    await api.enregistrerCarte(jeton, cartePourApi(etat));
    if (checkin) await api.envoyerCheckIn(jeton, checkinPourApi(checkin));
    for (const o of etat.objectifs) if (o.id !== 'course') await creerObjectif(jeton, o);
  };

  return {
    etat, ratio, feu, seancePrevue, seanceDuJour, etape, restants, blocage, casesParSemaine: nParSemaine,
    enPause, enReprise, feuRouge, bilan,
    rang: rangPour(etat.points),
    /** On peut sauter la case actuelle (pas pour prendre de l'avance sur la semaine). */
    peutSauter: !!profil && !enPause && (modeDev || peutSauter({ caseActuelle, casesParSemaine: nParSemaine, semaine: etat.suivi.semaine, effortsDuJour: 0 })),
    /** Pas la forme, pas pu s'entraîner : on passe à la case suivante, sans points. */
    sauterCase() {
      if (!profil || enPause || (!modeDev && !peutSauter({ caseActuelle, casesParSemaine: nParSemaine, semaine: etat.suivi.semaine, effortsDuJour: 0 }))) return;
      maj((e) => ({ ...e, caseActuelle: e.caseActuelle + 1, effortsCase: [], casesSautees: [...e.casesSautees, e.caseActuelle], repos: false }));
    },
    /** Le prochain objectif devant soi (rond jaune de la carte). */
    prochain: prochainObjectif(etat.objectifs, caseActuelle),
    /** Mode dev : toutes les cases visibles, cases enchaînées sans attendre, données de démo. */
    modeDev,
    /** Vrai quand la séance du jour a été changée à cause du feu. */
    adaptee: !!(seancePrevue && seanceDuJour && seancePrevue.id !== seanceDuJour.id),
    journeeValidee: !!checkin && (etat.faitsAujourdhui.length > 0 || etat.repos || etat.recupDuJour),

    creerProfil(p: Profil) {
      const objectifs = p.course
        ? [placerObjectif(libelleCourse(p.course), joursAvantCourse(p.course.date), 0, p.seancesParSemaine, 'course')]
        : [];
      maj((e) => ({ ...e, profil: p, objectifs, suivi: nouveauSuivi(), jour: dateLocale(new Date()) }));
      envoyer((j) => api.majProfil(j, profilPourApi(p)));
    },
    majAvatar(avatar: Avatar) {
      maj((e) => ({ ...e, avatar }));
    },
    majProfil(partiel: Partial<Profil>) {
      if (!profil) return;
      const p = { ...profil, ...partiel };
      maj((e) => ({ ...e, profil: p }));
      envoyer((j) => api.majProfil(j, profilPourApi(p)));
    },
    validerCheckIn(c: CheckIn) {
      maj((e) => ({ ...e, checkin: c, suivi: apresCheckIn(e.suivi) }));
      envoyer((j) => api.envoyerCheckIn(j, checkinPourApi(c)));
    },
    refaireCheckIn: () => maj((e) => ({ ...e, checkin: null })),
    /**
     * Lance un effort de la case (par défaut le premier qui reste ; dans une case double, on choisit l'ordre).
     * Pas de séance sans check-in : c'est lui qui adapte la séance au feu du jour.
     */
    demarrerSeance(id: IdSeance = restants[0], courte = false) {
      if (!feu || blocage || enPause || feuRouge || !id || !restants.includes(id)) return;
      maj((e) => ({ ...e, repos: false, seanceEnCours: adapter(id).id, effortEnCours: id, format: courte ? 'courte' : formatNormal, recupEnCours: false }));
    },
    /** Fatigué ou feu rouge : une récup de 20 min. Elle valide la journée, la case attend. */
    faireRecup: () => maj((e) => ({ ...e, seanceEnCours: RECUP, effortEnCours: null, format: 'normal', recupEnCours: true })),
    /** « Pas envie » : on le note, sans reproche. */
    pasEnvie: () => maj((e) => ({ ...e, repos: true })),
    /** Malade, blessé, en voyage : le plan et la série sont gelés quelques jours. */
    mettreEnPause: (jours: number) => maj((e) => ({ ...e, repos: false, suivi: commencerPause(e.suivi, jours) })),
    /** Reprendre avant la fin de la pause : une semaine de reprise allégée commence. */
    reprendre: () => maj((e) => ({ ...e, checkin: null, suivi: reprendre(e.suivi, JOURS_REPRISE) })),
    /** Bilan : accepter la proposition (un jour de moins) ou la laisser. */
    accepterBilan(jours: number) {
      if (!profil) return;
      const p = { ...profil, seancesParSemaine: jours };
      maj((e) => ({ ...e, profil: p, bilanVu: e.suivi.semaine }));
      envoyer((j) => api.majProfil(j, profilPourApi(p)));
    },
    ignorerBilan: () => maj((e) => ({ ...e, bilanVu: e.suivi.semaine })),
    /** Dev : lance tout de suite l'effort suivant de la case, sans check-in ni limite du jour ou de la semaine. */
    demarrerCaseDev(id: IdSeance = restants[0]) {
      if (!profil || !modeDev || !id) return;
      maj((e) => ({ ...e, repos: false, seanceEnCours: adapter(id).id, effortEnCours: id, format: formatNormal, recupEnCours: false }));
    },
    /**
     * Dev : 8 semaines de fausses données pour voir l'écran Progrès rempli.
     * Rien n'est enregistré : la vraie progression (carte, points) n'est pas touchée.
     */
    progresDemo() {
      if (!profil || !modeDev) return null;
      const { suivi, seances } = donneesDemo(profil, jourDeLaSemaine());
      const historique: EntreeHistorique[] = [...seances].reverse().map((d) => ({
        jour: jourAffiche(new Date(Date.now() - d.joursAvant * 86_400_000)),
        nom: SEANCES[d.id].nom, dureeMin: d.dureeMin, difficulte: d.difficulte, points: d.points,
        detail: SEANCES[d.id].km ? `${String(SEANCES[d.id].km).replace('.', ',')} km` : '',
      }));
      return { suivi, historique, records: { squat: 112, couche: 84 }, points: seances.reduce((a, d) => a + d.points, 0), caseActuelle: seances.length };
    },
    /** Ferme l'écran de séance (après l'enregistrement, ou pour quitter sans enregistrer). */
    abandonnerSeance: () => maj((e) => ({ ...e, seanceEnCours: null, effortEnCours: null, format: 'normal', recupEnCours: false })),
    basculerRepos: () => maj((e) => ({ ...e, repos: !e.repos })),
    /** Enregistre un effort. La case n'est finie (et on avance) que quand tous ses efforts sont faits. */
    terminerSeance(seance: Seance, fin: FinDeSeance): { points: number; record: string | null; caseFinie: boolean; reste: Seance | null; recup: boolean; nouveauRang: string | null } {
      const points = pointsEffort(fin.dureeMin, fin.difficulte);
      let record: string | null = null;
      const records = { ...etat.records };
      for (const s of fin.series ?? []) {
        if (!s.cle || s.chargeKg <= 0) continue;
        const estime = maxEstime(s.chargeKg, s.reps);
        if (estime > records[s.cle]) {
          records[s.cle] = estime;
          record = `${s.exercice} : ${estime} kg`;
        }
      }
      const detail = seance.type === 'course' ? detailCourse(fin.km, fin.denivele) : '';
      const nouveauRang = rangMonte(etat.points, etat.points + points);
      const entree = { jour: jourAffiche(new Date()), nom: seance.nom, dureeMin: fin.dureeMin, difficulte: fin.difficulte, points, detail };
      // Une récup compte dans l'effort et valide la journée, mais ne fait pas avancer la carte.
      if (etat.recupEnCours) {
        maj((e) => ({ ...e, recupEnCours: false, recupDuJour: true, points: e.points + points, suivi: apresSeance(e.suivi, points), historique: [entree, ...e.historique] }));
        envoyer((j) => api.envoyerSeance(j, { jour: dateLocale(new Date()), seance_prevue: null, seance_faite: seance.id, type: seance.type, duree_min: fin.dureeMin, difficulte: fin.difficulte, km: fin.km ?? null, denivele_m: null, series: [] }));
        return { points, record: null, caseFinie: false, reste: null, recup: true, nouveauRang };
      }
      const prevu = etat.effortEnCours ?? restants[0] ?? seance.id;
      const effortsCase = [...etat.effortsCase, prevu];
      const reste = etape ? effortsRestants(etape, effortsCase) : [];
      const caseFinie = reste.length === 0;
      maj((e) => ({
        ...e, records, repos: false, effortEnCours: null, format: 'normal', points: e.points + points,
        faitsAujourdhui: [...e.faitsAujourdhui, { id: seance.id, points }],
        effortsCase: caseFinie ? [] : effortsCase,
        caseActuelle: caseFinie ? e.caseActuelle + 1 : e.caseActuelle,
        suivi: caseFinie ? apresCase(apresSeance(e.suivi, points)) : apresSeance(e.suivi, points),
        historique: [entree, ...e.historique],
      }));
      envoyer((j) => api.envoyerSeance(j, {
        jour: dateLocale(new Date()), seance_prevue: prevu, seance_faite: seance.id, type: seance.type, duree_min: fin.dureeMin,
        difficulte: fin.difficulte, km: fin.km ?? null, denivele_m: fin.denivele ?? null,
        series: (fin.series ?? []).map((s) => ({ exercice: s.exercice, reps: s.reps, charge_kg: s.chargeKg })),
      }));
      return { points, record, caseFinie, reste: reste[0] ? SEANCES[reste[0]] : null, recup: false, nouveauRang };
    },
    /** Dev : simule le lendemain pour pouvoir enchaîner les cases (sinon le jour avance tout seul, voir AppProvider). */
    jourSuivant: () => maj((e) => passerJours(e, 1)),
    ajouterObjectif(libelle: string, type: string, jours: number) {
      if (!profil) return;
      const objectif = { ...placerObjectif(libelle, jours, caseActuelle, profil.seancesParSemaine), type };
      maj((e) => ({ ...e, objectifs: [...e.objectifs, objectif] }));
      envoyer((j) => creerObjectif(j, objectif));
    },
    supprimerObjectif(id: string) {
      const idServeur = etat.objectifs.find((o) => o.id === id)?.idServeur;
      maj((e) => ({ ...e, objectifs: e.objectifs.filter((o) => o.id !== id) }));
      if (idServeur !== undefined) envoyer((j) => api.supprimerObjectif(j, idServeur));
    },
    definirGouts: (g: Gouts) => maj((e) => ({ ...e, gouts: g, decalages: {}, manges: {}, coches: {} })),
    modifierGouts: () => maj((e) => ({ ...e, gouts: null })),
    goutsOuDefaut: etat.gouts ?? GOUTS_PAR_DEFAUT,
    autrePlat: (cle: string) => maj((e) => ({ ...e, decalages: { ...e.decalages, [cle]: (e.decalages[cle] ?? 0) + 1 } })),
    basculerMange: (cle: string) => maj((e) => ({ ...e, manges: { ...e.manges, [cle]: !e.manges[cle] } })),
    basculerCoche: (nom: string) => maj((e) => ({ ...e, coches: { ...e.coches, [nom]: !e.coches[nom] } })),
    /** Compte existant : ses données remplacent celles de l'app. Compte sans données : il reçoit celles de l'app. */
    async seConnecter(email: string, motDePasse: string, nouveau: boolean): Promise<string | null> {
      try {
        const { jeton } = nouveau ? await api.inscription(email, motDePasse) : await api.connexion(email, motDePasse);
        const donnees = nouveau ? null : await relire(api, jeton);
        // Sans stockage disponible, on reste connecté jusqu'à la fermeture de l'app.
        await garderSession({ jeton, email }).catch(() => undefined);
        maj((e) => ({ ...(donnees ? { ...DEPART, ...donnees } : e), ouverture: 'prete', jeton, email, messageSync: 'Connecté' }));
        if (!donnees) envoyerAuServeur(jeton, remplirCompte, maj);
        return null;
      } catch (err) {
        return err instanceof ErreurApi ? err.message : 'Connexion impossible';
      }
    },
    seDeconnecter() {
      void oublierSession().catch(() => undefined);
      maj((e) => ({ ...e, jeton: null, email: null, messageSync: null }));
    },
    /** Serveur injoignable ou session expirée : utiliser l'app sans compte. Le jeton gardé servira à la prochaine ouverture. */
    continuerSansCompte: () => maj((e) => ({ ...e, ouverture: 'prete', email: null })),
    async toutEffacer() {
      if (etat.jeton) await api.supprimerCompte(etat.jeton).catch(() => undefined);
      await oublierSession().catch(() => undefined);
      maj(() => ({ ...DEPART, jour: dateLocale(new Date()) }));
    },
  };
}

type App = ReturnType<typeof fabriquer> & { rouvrir: () => void };
const Contexte = createContext<App | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState<Etat>({ ...DEPART, ouverture: 'chargement' });

  const ouvrir = useCallback(async () => {
    const o = await ouvrirSession({ lireSession, oublierSession }, api);
    // Un seul changement d'état : le profil, le suivi et son jour arrivent ensemble.
    setEtat((e) => {
      if (e.ouverture !== 'chargement') return e;
      if (o.cas === 'sans-compte') return { ...e, ouverture: 'prete' };
      if (o.cas === 'expiree') return { ...e, ouverture: 'expiree', email: o.email };
      if (o.cas === 'injoignable') return { ...e, ouverture: 'injoignable' };
      return { ...e, ...o.donnees, ...o.session, ouverture: 'prete', messageSync: 'Synchronisé' };
    });
  }, []);
  useEffect(() => { void ouvrir(); }, [ouvrir]);

  // Le jour avance tout seul : à l'ouverture, au retour au premier plan, quand une séance se ferme (elle a pu passer minuit)
  // et quand `jour` change (état relu).
  useEffect(() => {
    setEtat(rattraperJours);
    const abonnement = AppState.addEventListener('change', (statut) => {
      if (statut === 'active') setEtat(rattraperJours);
    });
    return () => abonnement.remove();
  }, [etat.seanceEnCours, etat.jour]);

  // La position sur la carte est enregistrée dès qu'elle change, quelle que soit l'action qui l'a changée.
  const { jeton } = etat;
  const carte = jeton && etat.profil ? JSON.stringify(cartePourApi(etat)) : null;
  useEffect(() => {
    if (jeton && carte) envoyerAuServeur(jeton, (j) => api.enregistrerCarte(j, JSON.parse(carte)), setEtat);
  }, [jeton, carte]);

  const app = useMemo(() => ({
    ...fabriquer(etat, setEtat),
    /** Serveur injoignable à l'ouverture : on réessaie. */
    rouvrir() {
      setEtat((e) => ({ ...e, ouverture: 'chargement' }));
      void ouvrir();
    },
  }), [etat, ouvrir]);
  return <Contexte.Provider value={app}>{children}</Contexte.Provider>;
}

export function useApp(): App {
  const app = useContext(Contexte);
  if (!app) throw new Error('useApp doit être utilisé dans <AppProvider>');
  return app;
}
