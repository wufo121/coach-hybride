import { describe, expect, it } from 'vitest';

import {
  auRavito, avancer, avantDecor, avantRavito, bornesParSeance, borneDeLEtape, borneDuRavito, effortsParSemaine, decorA, decrireDecor, placerObjectif, rangerCourse, ravitosAtteints,
  seancesPourAtteindre, villesEtapes,
} from './index';

const semaine = (efforts: number, depart = 0) => Array.from({ length: efforts }).reduce<number>((b) => avancer(b, efforts), depart);

describe('avancer sur la route', () => {
  it('une semaine tenue vaut 100 bornes, quel que soit le nombre de séances', () => {
    for (const efforts of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      expect(semaine(efforts)).toBe(100);
      expect(semaine(efforts, semaine(efforts, 1200))).toBe(1400);
    }
    expect(bornesParSeance(4)).toBe(25);
  });
  it('dit combien de séances il reste', () => {
    expect(seancesPourAtteindre(100, 6)).toBe(6);
    expect(seancesPourAtteindre(100 - avancer(0, 6), 6)).toBe(5);
    expect(seancesPourAtteindre(30, 4)).toBe(2);
    expect(seancesPourAtteindre(0, 4)).toBe(0);
  });
  it('16 semaines à 4 séances : le compte de séances tombe juste', () => {
    const profil = { course: { type: 'Hyrox' as const, nom: 'Hyrox', km: 0, date: '2027-04-01' }, seancesParSemaine: 4, enParallele: [] };
    expect(seancesPourAtteindre(placerObjectif('Hyrox', 16 * 7, 0).borneCible, effortsParSemaine(profil))).toBe(64);
  });
  it('place un ravito de bienvenue dès la 1re ou la 2e séance, puis un toutes les 100 bornes', () => {
    expect([0, 24, 25, 99, 100, 250].map(ravitosAtteints)).toEqual([0, 0, 1, 1, 2, 3]);
    expect([1, 2, 3].map(borneDuRavito)).toEqual([25, 100, 200]);
    expect(avantRavito(0)).toBe(25);
    for (const n of [2, 3, 4, 5, 6, 7]) expect(seancesPourAtteindre(25, n)).toBeLessThanOrEqual(2);
    expect([0, 25, 60, 100].map(auRavito)).toEqual([false, true, false, true]);
    expect(avantRavito(75)).toBe(25);
    expect(avantRavito(100)).toBe(100);
  });
});

describe('les décors', () => {
  it('changent toutes les 200 bornes, sans fin et sans retour au début', () => {
    expect([0, 199, 200, 1200].map(decorA)).toEqual([0, 0, 1, 6]);
    expect(avantDecor(150)).toBe(50);
    expect(avantDecor(200)).toBe(200);
    expect(decrireDecor(0).nom).toBe('Le parc');
    expect(decrireDecor(8)).toEqual({ paysage: 2, lumiere: 1, nom: 'La plage au couchant' });
    expect(new Set(Array.from({ length: 24 }, (_, d) => decrireDecor(d).nom)).size).toBe(24);
  });
});

describe('les villes-étapes', () => {
  const squat = placerObjectif('Squat à 120 kg', 28, 0, 'a');
  it('restent sur la route une fois atteintes, et la suivante part de là où on est', () => {
    expect(squat.borneCible).toBe(400);
    const suivant = placerObjectif('10 km en 40 min', 14, 400, 'b');
    expect(suivant).toMatchObject({ borneDepart: 400, borneCible: 600 });
    expect(villesEtapes([suivant, squat], 400).map((v) => [v.borne, v.atteinte])).toEqual([[400, true], [600, false]]);
  });
  it('se partagent quand elles sont presque au même endroit', () => {
    const [ville, ...autres] = villesEtapes([squat, placerObjectif('Poids', 28, 10, 'c')], 0);
    expect(ville.objectifs).toHaveLength(2);
    expect(autres).toEqual([]);
  });
  it('le lendemain de la course, sa ville est derrière, même avec des séances manquées', () => {
    const course = placerObjectif('Semi', 28, 0, 'course');
    expect(rangerCourse([course, squat], '2027-03-01', '2027-03-01', 250)).toEqual([course, squat]);
    expect(rangerCourse([course, squat], '2027-03-01', '2027-03-02', 250)).toEqual([{ ...course, borneCible: 250 }, squat]);
    expect(rangerCourse([course], '2027-03-01', '2027-03-02', 450)).toEqual([course]);
    expect(rangerCourse([squat], undefined, '2027-03-02', 250)).toEqual([squat]);
  });
});

describe('progression du temps des cases', () => {
  const profil = { course: { type: 'Semi' as const, nom: 'Semi', km: 21, date: '2027-04-01' }, seancesParSemaine: 4, enParallele: [] };
  it('une semaine de cases devient 100 bornes, et les séances de la semaine en cours comptent', () => {
    expect(borneDeLEtape(profil, 0)).toBe(0);
    expect(borneDeLEtape(profil, 12)).toBe(300);
    expect(borneDeLEtape(profil, 13)).toBeGreaterThan(300);
    expect(borneDeLEtape(profil, 13, 1)).toBeGreaterThan(borneDeLEtape(profil, 13));
  });
});
