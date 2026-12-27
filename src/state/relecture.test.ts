import { describe, expect, it } from 'vitest';

import type { CheckInApi, ProfilApi, SeanceApi } from '../api/client';
import { apresEtape, AVATAR_DEPART, apresCheckIn, apresSeance, nouveauSuivi, placerObjectif, type Profil } from '../core';
import { cartePourApi, versEtat, type EtatCarte } from './relecture';

const MIDI = new Date(2026, 10, 12, 12); // jeudi 12 novembre 2026
const PROFIL: Profil = {
  prenom: 'Antoine', age: 25, poidsKg: 75, tailleCm: 180, sexe: 'Homme', enParallele: ['Plus de muscle'], poidsCibleKg: 73,
  course: { type: 'Trail', nom: 'Trail du lac', km: 40, date: '2027-03-01' },
  seancesParSemaine: 4, lieu: 'Maison', materielMaison: ['Haltères'], zonesSensibles: ['Genou'],
};
const profilApi: ProfilApi = {
  prenom: 'Antoine', age: 25, sexe: 'Homme', taille_cm: 180, poids_kg: 75, poids_cible_kg: 73, seances_par_semaine: 4, lieu: 'Maison',
  materiel_maison: ['Haltères'], zones_sensibles: ['Genou'], en_parallele: ['Plus de muscle'], case_actuelle: 6,
};
const seance = (s: Partial<SeanceApi>): SeanceApi =>
  ({ jour: '2026-11-12', seance_prevue: 'ef45', seance_faite: 'ef45', type: 'course', duree_min: 45, difficulte: 4, points_effort: 180, km: 8.2, denivele_m: null, ...s });
const checkin = (jour: string): CheckInApi => ({ jour, sommeil: 2, courbatures: 1, douleur: 0, stress: 1, zone_douleur: null });
const vide = { objectifs: [], checkins: [], seances: [] };

const ETAT: EtatCarte = {
  jour: '2026-11-12', profil: PROFIL, bornes: 137.5, etapeActuelle: 6, effortsEtape: ['ef45'], points: 1200, bilanVu: 1,
  objectifs: [placerObjectif('Trail du lac 40 km', 109, 0, 'course'), { ...placerObjectif('Squat', 28, 60, 's9'), idServeur: 9 }],
  suivi: { ...apresEtape(apresSeance(apresCheckIn(nouveauSuivi(3)), 180)), semaine: 1, pause: 2 }, records: { squat: 110, couche: 80 },
  avatar: { ...AVATAR_DEPART, peau: 'ebene', haut: 'veste' },
};

describe('la route survit à un aller-retour par le serveur', () => {
  // JSON : exactement ce que le réseau transporte.
  const carte = JSON.parse(JSON.stringify(cartePourApi(ETAT)));
  const relu = versEtat({ ...vide, profil: profilApi, carte, objectifs: [{ id: 9, libelle: 'Squat', jours: 28, case_depart: 3, case_cible: 19 }] }, MIDI);
  it('rend la même position, le même plan et le même suivi', () => {
    expect(relu).toMatchObject(ETAT);
    expect(relu.suivi).toEqual(ETAT.suivi); // l'avatar est ressorti du suivi
  });
  it('donne l\'avatar de départ à une carte enregistrée avant l\'avatar', () => {
    expect(versEtat({ ...vide, profil: profilApi, carte: { ...carte, suivi: ETAT.suivi } }, MIDI).avatar).toEqual(AVATAR_DEPART);
  });
  it('rend le niveau, et ramène une cible dangereuse dans les limites', () => {
    const niveau = { course: 'Occasionnel', volumeKm: 17, chrono: { km: 10, min: 55 }, muscu: 'Un peu' } as const;
    const enregistree = JSON.parse(JSON.stringify(cartePourApi({ ...ETAT, profil: { ...PROFIL, niveau } })));
    const lu = versEtat({ ...vide, profil: { ...profilApi, poids_cible_kg: 35 }, carte: enregistree }, MIDI);
    expect(lu.profil).toMatchObject({ niveau, poidsCibleKg: 60 });
    expect(lu.suivi).toEqual(ETAT.suivi);
  });
  it('convertit une progression du temps des cases, sans rien perdre', () => {
    const { route: _, etapesSemaine, etapesPassees: __, sauteesSemaine: ___, ...reste } = carte.suivi;
    const ancienne = {
      ...carte, efforts_case: [], cases_sautees: [2], suivi: { ...reste, casesSemaine: etapesSemaine, casesPassees: [4] },
      objectif_course: { libelle: 'Trail du lac 40 km', jours: 109, caseDepart: 0, caseCible: 62 },
    };
    const lu = versEtat({ ...vide, profil: profilApi, carte: { ...ancienne, case_actuelle: 8 }, objectifs: [{ id: 9, libelle: 'Squat', jours: 28, case_depart: 4, case_cible: 20 }] }, MIDI);
    expect(lu).toMatchObject({ bornes: 200, etapeActuelle: 8, points: 1200, suivi: { etapesSemaine: 1, etapesPassees: [4], sauteesSemaine: 0 } });
    expect(lu.objectifs[0]).toMatchObject({ id: 'course', borneDepart: 0 });
    expect(lu.objectifs[0].borneCible).toBeGreaterThan(1500);
    expect(lu.objectifs[1]).toMatchObject({ borneDepart: 100, borneCible: 500 });
    // Une fois enregistrée en bornes, elle ne bouge plus.
    const apres = JSON.parse(JSON.stringify(cartePourApi(lu)));
    expect(versEtat({ ...vide, profil: { ...profilApi, seances_par_semaine: 6 }, carte: apres }, MIDI).bornes).toBe(200);
  });
  it('garde l\'absence de course', () => {
    const sans = cartePourApi({ ...ETAT, profil: { ...PROFIL, course: null }, objectifs: [] });
    expect(sans).toMatchObject({ course: null, objectif_course: null });
    expect(versEtat({ ...vide, profil: profilApi, carte: sans }, MIDI)).toMatchObject({ profil: { course: null }, objectifs: [] });
  });
});

describe('les données du jour', () => {
  it('reprend le check-in d\'aujourd\'hui, pas celui d\'hier', () => {
    expect(versEtat({ ...vide, profil: profilApi, carte: null, checkins: [checkin('2026-11-12'), checkin('2026-11-11')] }, MIDI).checkin).toMatchObject({ sommeil: 2, stress: 1 });
    expect(versEtat({ ...vide, profil: profilApi, carte: null, checkins: [checkin('2026-11-11')] }, MIDI).checkin).toBeNull();
  });
  it('compte les efforts du jour, sans les récups', () => {
    const seances = [seance({ seance_prevue: null, seance_faite: 'recov', points_effort: 40 }), seance({}), seance({ jour: '2026-11-11' })];
    const relu = versEtat({ ...vide, profil: profilApi, carte: null, seances }, MIDI);
    expect(relu.faitsAujourdhui).toEqual([{ id: 'ef45', points: 180 }]);
    expect(relu.recupDuJour).toBe(true);
    expect(relu.historique).toHaveLength(3);
    expect(relu.historique[1]).toMatchObject({ nom: 'Endurance fondamentale', detail: '8,2 km' });
  });
});

it('retrouve la position d\'un compte créé avant l\'enregistrement de la carte', () => {
  const seances = [seance({}), seance({ jour: '2026-11-08', seance_faite: 'Footing' })]; // dimanche : semaine d'avant
  const relu = versEtat({ ...vide, profil: profilApi, carte: null, seances }, MIDI);
  expect(relu).toMatchObject({ etapeActuelle: 6, points: 360, jour: '2026-11-12' });
  expect(relu.suivi).toMatchObject({ semaine: 1, pointsSemaine: 180, seancesSemaine: 1, pointsParJour: [180, 0, 0, 0, 180] });
  expect(relu.historique[1].nom).toBe('Footing');
});
