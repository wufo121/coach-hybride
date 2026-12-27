import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { api, ENV, ErreurApi } from '@/api/client';
import {
  adapterSeance, apresCheckIn, blocage as calculerBlocage, avancer, donneesDemo, effortsParSemaine, effortsRestants, etapeDuPlan, etapesParSemaine, jourDeLaSemaine,
  libelleCourse, SEANCES, apresSeance, calculerFeu, GOUTS_PAR_DEFAUT, joursAvantCourse, maxEstime,
  avancerJours, dateLocale, joursEcoules,
  ajusterSeance, apresEtape, apresSaut, peutSauter, rangerCourse, rangMonte, rangPour, bilanSemaines, commencerPause, conseilFeuRouge, JOURS_REPRISE, prochainObjectif, RECUP, reprendre, type Format,
  nouveauSuivi, noter, placerObjectif, chargeSeance, pointsSeance, ratioDuSuivi, palierReprise, PREMIER_RAVITO, semaineEnCours, suivreDouleur, estDeRetour,
  type RespectIntensite,
  AVATAR_DEPART, type Avatar, type CheckIn, type Etape, type Feu, type Gouts, type IdSeance, type ObjectifCarte, type Profil, type Seance, type Suivi,
} from '@/core';

import { garderSession, lireSession, oublierSession } from './jeton';
import { cartePourApi, detailCourse, jourAffiche, type EntreeHistorique } from './relecture';
import { ouvrirSession, relire } from './session';

// L'état de l'app, en mémoire. Les écrans le lisent avec useApp() et le modifient par les actions.
// Quand un compte est connecté, chaque action importante est aussi envoyée au backend, et tout est relu à l'ouverture (session.ts).

export type SerieFaite = { exercice: string; reps: number; chargeKg: number; dureeSec?: number; cle?: 'squat' | 'couche' };

/** Ce que l'app affiche à l'ouverture : on relit le compte, un problème empêche de le relire, ou tout est prêt. */
export type PhaseOuverture = 'chargement' | 'injoignable' | 'expiree' | 'prete';

type Etat = {
  ouverture: PhaseOuverture;
  profil: Profil | null;
  checkin: CheckIn | null;
  /** Où on en est sur la route (src/core/voyage.ts). Ne fait que monter. */
  bornes: number;
  /** Où on en est dans le plan : le numéro de l'étape à faire. */
  etapeActuelle: number;
  objectifs: ObjectifCarte[];
  /** La séance affichée (adaptée au feu) et l'effort du plan qu'elle remplace. */
  seanceEnCours: IdSeance | null;
  effortEnCours: IdSeance | null;
  /** Efforts déjà faits dans l'étape actuelle (un jour double en demande 2). */
  effortsEtape: IdSeance[];
  /** Efforts faits aujourd'hui (au plus 2, voir src/core/rythme.ts). */
  faitsAujourdhui: { id: IdSeance; points: number }[];
  /** « Pas envie » aujourd'hui : rien ne bouge, la séance attend. */
  repos: boolean;
  /** Format de la séance en cours (version courte, reprise) ; `recupEnCours` : une récup, qui fait avancer sur la route mais pas dans le plan. */
  format: Format;
  recupEnCours: boolean;
  /** Une récup faite aujourd'hui valide la journée. */
  recupDuJour: boolean;
  /** Semaine du plan dont le bilan a déjà été vu (il ne s'affiche qu'une fois). */
  bilanVu: number | null;
  /** Total des points d'effort : ils font monter de rang (src/core/rang.ts) et ne se perdent jamais. */
  points: number;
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
  profil: null, checkin: null, bornes: 0, etapeActuelle: 0, objectifs: [], seanceEnCours: null, effortEnCours: null, effortsEtape: [], faitsAujourdhui: [], repos: false,
  format: 'normal', recupEnCours: false, recupDuJour: false, bilanVu: null, points: 0,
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
  if (jours <= 0) return e;
  const jour = dateLocale(maintenant);
  return { ...passerJours(e, jours), jour, objectifs: rangerCourse(e.objectifs, e.profil.course?.date, jour, e.bornes) };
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
  const { profil, checkin, bornes } = etat;
  /** `null` tant qu'il n'y a pas une semaine complète d'historique. */
  const ratio = ratioDuSuivi(etat.suivi);
  // La douleur suivie d'un jour à l'autre (src/core/douleur.ts) : le feu en tient compte même après un bon check-in.
  const douleur = checkin ? suivreDouleur(etat.suivi.douleur, checkin) : etat.suivi.douleur;
  const palier = checkin ? palierReprise(douleur) : null;
  const feu: Feu | null = checkin ? calculerFeu(checkin, { ratio: ratio ?? 1, douleur }) : null;
  // L'étape actuelle du plan : 1 ou 2 efforts, et ce qu'il en reste à faire.
  const etape: Etape | null = profil ? etapeDuPlan(profil, etat.etapeActuelle) : null;
  const restants: IdSeance[] = etape ? effortsRestants(etape, etat.effortsEtape) : [];
  /** Séances par semaine : elles se partagent les 100 bornes de la semaine. */
  const efforts = profil ? effortsParSemaine(profil) : 1;
  const modeDev = ENV === 'dev';
  /** Pourquoi on ne peut pas faire d'effort maintenant (`null` si on peut). Le mode dev l'ignore. */
  const etatRythme = { effortsParSemaine: efforts, effortsSemaine: etat.suivi.seancesSemaine + etat.suivi.sauteesSemaine, effortsDuJour: etat.faitsAujourdhui.length, uneParJour: palier !== null };
  const blocage = profil && !modeDev ? calculerBlocage(etatRythme) : null;
  const adapter = (id: IdSeance) => (feu ? adapterSeance(id, feu.niveau, palier) ?? SEANCES[id] : SEANCES[id]);
  // Les aléas : pause (rien à faire), reprise (séances à 70 %), feu rouge (récup ou repos, la séance attend).
  const enPause = etat.suivi.pause > 0;
  const enReprise = etat.suivi.reprise > 0;
  const formatNormal: Format = enReprise || palier === 2 ? 'reprise' : 'normal';
  const feuRouge = feu?.niveau === 'rouge' ? conseilFeuRouge(checkin?.douleur ?? 0, douleur?.jours) : null;
  const seancePrevue: Seance | null = restants[0] ? SEANCES[restants[0]] : null;
  const seanceDuJour: Seance | null = blocage || enPause || feuRouge || !restants[0] ? null : ajusterSeance(adapter(restants[0]), formatNormal);
  // Le bilan des semaines passées : une fois par semaine, et seulement s'il a quelque chose à dire.
  const objectifCourse = etat.objectifs.find((o) => o.id === 'course') ?? null;
  const bilan = profil && etat.bilanVu !== etat.suivi.semaine
    ? bilanSemaines({
      etapesPassees: etat.suivi.etapesPassees, etapesParSemaine: etapesParSemaine(profil), seancesParSemaine: profil.seancesParSemaine,
      bornesAvantCourse: objectifCourse ? objectifCourse.borneCible - bornes : null,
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
    const f = calculerFeu(c, { ratio: ratio ?? 1, douleur: suivreDouleur(etat.suivi.douleur, c) });
    return { jour: dateLocale(new Date()), sommeil: c.sommeil, courbatures: c.courbatures, douleur: c.douleur, stress: c.stress, zone_douleur: c.zoneDouleur ?? null, feu: f.niveau, raison: f.raison.slice(0, 120) };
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
    etat, ratio, feu, seancePrevue, seanceDuJour, etape, restants, blocage, effortsParSemaine: efforts,
    enPause, enReprise, feuRouge, bilan, formatDuJour: formatNormal,
    /** La douleur à surveiller et son palier de reprise (`null` : rien à ménager). Avant le check-in : celle dont on demande des nouvelles. */
    douleur, palier,
    /** Fait et à faire cette semaine. */
    semaine: profil ? semaineEnCours(profil, etat.etapeActuelle, etat.suivi, etat.faitsAujourdhui.length > 0) : null,
    /** Le tout premier jour : on montre la séance avant de poser des questions, et on propose la découverte. */
    premierJour: !checkin && etat.historique.length === 0 && bornes === 0,
    /** Plusieurs jours sans venir : un mot d'accueil, et quelques séances allégées après le check-in. */
    deRetour: !checkin && estDeRetour(etat.suivi) ? etat.suivi.absence : null,
    rang: rangPour(etat.points),
    /** On peut sauter la séance prévue (tant que la semaine n'est pas bouclée). */
    peutSauter: !!profil && !enPause && (modeDev || peutSauter(etatRythme)),
    /** Pas la forme, pas pu s'entraîner : le plan passe à la suite, sans points. La route ne bouge pas : rien n'est perdu. */
    sauterSeance() {
      if (!profil || enPause || (!modeDev && !peutSauter(etatRythme))) return;
      maj((e) => ({ ...e, etapeActuelle: e.etapeActuelle + 1, effortsEtape: [], repos: false, suivi: noter(apresSaut(e.suivi, restants.length), restants[0], 'sautee') }));
    },
    /** La prochaine ville-étape devant soi. */
    prochain: prochainObjectif(etat.objectifs, bornes),
    /** Mode dev : la route sans nuages, séances enchaînées sans attendre, données de démo. */
    modeDev,
    /** Vrai quand la séance du jour a été changée à cause du feu. */
    adaptee: !!(seancePrevue && seanceDuJour && seancePrevue.id !== seanceDuJour.id),
    journeeValidee: !!checkin && (etat.faitsAujourdhui.length > 0 || etat.repos || etat.recupDuJour),

    creerProfil(p: Profil) {
      const objectifs = p.course
        ? [placerObjectif(libelleCourse(p.course), joursAvantCourse(p.course.date), 0, 'course')]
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
      maj((e) => ({ ...e, checkin: c, suivi: apresCheckIn(e.suivi, c, JOURS_REPRISE) }));
      envoyer((j) => api.envoyerCheckIn(j, checkinPourApi(c)));
    },
    refaireCheckIn: () => maj((e) => ({ ...e, checkin: null })),
    /**
     * Lance un effort de l'étape (par défaut le premier qui reste ; un jour double, on choisit l'ordre).
     * Pas de séance sans check-in : c'est lui qui adapte la séance au feu du jour.
     */
    demarrerSeance(id: IdSeance = restants[0], courte = false) {
      if (!feu || blocage || enPause || feuRouge || !id || !restants.includes(id)) return;
      maj((e) => ({ ...e, repos: false, seanceEnCours: adapter(id).id, effortEnCours: id, format: courte ? 'courte' : formatNormal, recupEnCours: false }));
    },
    /** Fatigué ou feu rouge : une récup de 20 min. Elle valide la journée, la séance prévue attend. */
    faireRecup: () => maj((e) => ({ ...e, seanceEnCours: RECUP, effortEnCours: null, format: 'normal', recupEnCours: true })),
    /** Séance découverte, le premier jour : 10 min sans matériel, en plus du plan. Pas besoin de check-in. */
    demarrerDecouverte: () => maj((e) => ({ ...e, seanceEnCours: 'decouverte', effortEnCours: null, format: 'normal', recupEnCours: false })),
    /** L'heure du rappel quotidien, ou 'non'. La notification elle-même : features/rappel. */
    choisirRappel: (rappel: number | 'non') => maj((e) => ({ ...e, suivi: { ...e.suivi, rappel } })),
    /** « Pas envie » ou « repos complet » : on le note, sans reproche. */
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
    /** Dev : lance tout de suite l'effort suivant du plan, sans check-in ni limite du jour ou de la semaine. */
    demarrerDev(id: IdSeance = restants[0]) {
      if (!profil || !modeDev || !id) return;
      maj((e) => ({ ...e, repos: false, seanceEnCours: adapter(id).id, effortEnCours: id, format: formatNormal, recupEnCours: false }));
    },
    /**
     * Dev : 8 semaines de fausses données pour voir l'écran Progrès rempli.
     * Rien n'est enregistré : la vraie progression (route, points) n'est pas touchée.
     */
    progresDemo() {
      if (!profil || !modeDev) return null;
      const { suivi, seances } = donneesDemo(profil, jourDeLaSemaine());
      const historique: EntreeHistorique[] = [...seances].reverse().map((d) => ({
        jour: jourAffiche(new Date(Date.now() - d.joursAvant * 86_400_000)),
        nom: SEANCES[d.id].nom, dureeMin: d.dureeMin, difficulte: d.difficulte, points: d.points,
        detail: SEANCES[d.id].km ? `${String(SEANCES[d.id].km).replace('.', ',')} km` : '',
      }));
      return { suivi, historique, records: { squat: 112, couche: 84 }, points: seances.reduce((a, d) => a + d.points, 0), bornes: seances.reduce((b) => avancer(b, efforts), 0) };
    },
    /** Ferme l'écran de séance (après l'enregistrement, ou pour quitter sans enregistrer). */
    abandonnerSeance: () => maj((e) => ({ ...e, seanceEnCours: null, effortEnCours: null, format: 'normal', recupEnCours: false })),
    basculerRepos: () => maj((e) => ({ ...e, repos: !e.repos })),
    /** Enregistre un effort : on avance sur la route. Le plan passe à l'étape suivante quand tous ses efforts sont faits. */
    terminerSeance(seance: Seance, fin: FinDeSeance): { points: number; record: string | null; bornes: number; reste: Seance | null; recup: boolean; nouveauRang: string | null; intensite: RespectIntensite; visee: readonly [number, number] } {
      const { points, intensite, visee } = pointsSeance(seance, fin.dureeMin, fin.difficulte);
      const charge = chargeSeance(fin.dureeMin, fin.difficulte);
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
      // La découverte amène droit au ravito de bienvenue. Elle est en plus du plan : elle n'entame pas la semaine.
      if (seance.id === 'decouverte') {
        const arrivee = Math.max(bornes, PREMIER_RAVITO);
        maj((e) => ({ ...e, bornes: arrivee, points: e.points + points, suivi: apresSeance(e.suivi, charge, false), historique: [entree, ...e.historique] }));
        envoyer((j) => api.envoyerSeance(j, { jour: dateLocale(new Date()), seance_prevue: null, seance_faite: seance.id, type: seance.type, duree_min: fin.dureeMin, difficulte: fin.difficulte, series: [] }));
        return { points, intensite, visee, record: null, bornes: arrivee, reste: null, recup: false, nouveauRang };
      }
      // Une récup valide la journée et fait avancer comme une séance (une seule par jour), mais la séance prévue attend.
      if (etat.recupEnCours) {
        const arrivee = etat.recupDuJour ? bornes : avancer(bornes, efforts);
        maj((e) => ({ ...e, bornes: arrivee, recupEnCours: false, recupDuJour: true, points: e.points + points, suivi: noter(apresSeance(e.suivi, charge), seance.id, 'recup'), historique: [entree, ...e.historique] }));
        envoyer((j) => api.envoyerSeance(j, { jour: dateLocale(new Date()), seance_prevue: null, seance_faite: seance.id, type: seance.type, duree_min: fin.dureeMin, difficulte: fin.difficulte, km: fin.km ?? null, denivele_m: null, series: [] }));
        return { points, intensite, visee, record: null, bornes: arrivee, reste: null, recup: true, nouveauRang };
      }
      const prevu = etat.effortEnCours ?? restants[0] ?? seance.id;
      const effortsEtape = [...etat.effortsEtape, prevu];
      const arrivee = avancer(bornes, efforts);
      const reste = etape ? effortsRestants(etape, effortsEtape) : [];
      const etapeFinie = reste.length === 0;
      maj((e) => ({
        ...e, records, repos: false, effortEnCours: null, format: 'normal', points: e.points + points,
        faitsAujourdhui: [...e.faitsAujourdhui, { id: seance.id, points }],
        bornes: arrivee,
        effortsEtape: etapeFinie ? [] : effortsEtape,
        etapeActuelle: etapeFinie ? e.etapeActuelle + 1 : e.etapeActuelle,
        suivi: noter(etapeFinie ? apresEtape(apresSeance(e.suivi, charge)) : apresSeance(e.suivi, charge), seance.id, 'faite'),
        historique: [entree, ...e.historique],
      }));
      envoyer((j) => api.envoyerSeance(j, {
        jour: dateLocale(new Date()), seance_prevue: prevu, seance_faite: seance.id, type: seance.type, duree_min: fin.dureeMin,
        difficulte: fin.difficulte, km: fin.km ?? null, denivele_m: fin.denivele ?? null,
        series: (fin.series ?? []).map((s) => ({ exercice: s.exercice, reps: s.reps, charge_kg: s.chargeKg, duree_s: s.dureeSec })),
      }));
      return { points, intensite, visee, record, bornes: arrivee, reste: reste[0] ? SEANCES[reste[0]] : null, recup: false, nouveauRang };
    },
    /** Dev : simule le lendemain pour pouvoir enchaîner (sinon le jour avance tout seul, voir AppProvider). */
    jourSuivant: () => maj((e) => passerJours(e, 1)),
    ajouterObjectif(libelle: string, type: string, jours: number) {
      if (!profil) return;
      const objectif = { ...placerObjectif(libelle, jours, bornes), type };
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

  // La position sur la route est enregistrée dès qu'elle change, quelle que soit l'action qui l'a changée.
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
