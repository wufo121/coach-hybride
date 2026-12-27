import { describe, expect, it } from 'vitest';

import { allures, chargeDeDepart, entrainementPour, exercicesPour, formaterAllure, lireNiveau, lignesMontre, planSemaine, SEANCES, seancePour } from './index';
import type { IdSeance, Niveau, Profil } from './types';

const debutant: Niveau = { course: 'Débutant', volumeKm: 5, chrono: null, muscu: 'Jamais' };
const occasionnel: Niveau = { course: 'Occasionnel', volumeKm: 17, chrono: null, muscu: 'Un peu' };
const rapide: Niveau = { course: 'Régulier', volumeKm: 55, chrono: { km: 10, min: 40 }, muscu: 'Régulièrement' };
const profil: Profil = {
  prenom: 'Léa', age: 30, poidsKg: 60, tailleCm: 165, sexe: 'Femme', course: { type: 'Semi', nom: 'Semi', km: 21, date: '2027-04-01' },
  enParallele: [], poidsCibleKg: 60, seancesParSemaine: 4, lieu: 'Salle complète', materielMaison: [], zonesSensibles: [],
};

describe('allures', () => {
  it('sont plus lentes pour un débutant que pour un coureur régulier', () => {
    expect(formaterAllure(allures(debutant).facile)).toBe('8:00');
    expect(allures(occasionnel).facile).toBeLessThan(allures(debutant).facile);
  });
  it('suivent le chrono : 40 min au 10 km donnent une allure facile vers 5:05', () => {
    expect(formaterAllure(allures(rapide).facile)).toBe('5:05');
    // Le même niveau, mesuré sur un semi, donne une allure proche.
    expect(allures({ ...rapide, chrono: { km: 21.1, min: 88 } }).facile).toBeCloseTo(allures(rapide).facile, -1);
  });
  it('ignorent un chrono impossible', () => {
    expect(allures({ ...occasionnel, chrono: { km: 10, min: 5 } })).toEqual(allures(occasionnel));
  });
});

describe('séances au niveau', () => {
  it('ne changent pas sans niveau connu', () => expect(seancePour('ef45')).toBe(SEANCES.ef45));
  it('donnent une première séance différente à chacun', () => {
    const [d, o, r] = [debutant, occasionnel, rapide].map((n) => seancePour('ef45', n));
    expect(d).toMatchObject({ dureeMin: 25, km: 3 });
    expect(o).toMatchObject({ dureeMin: 35, km: 5 });
    expect(r).toMatchObject({ dureeMin: 45, km: 9 });
  });
  it('ne dépassent jamais la séance type, même après un an', () => {
    for (const n of [debutant, occasionnel, rapide]) for (const id of ['ef45', 'easy', 'long', 'longr', 'rando'] as IdSeance[]) for (const semaine of [0, 8, 52]) {
      expect(seancePour(id, n, semaine).dureeMin).toBeLessThanOrEqual(SEANCES[id].dureeMin);
    }
  });
  it('allongent la sortie longue doucement', () => {
    const durees = [0, 4, 8, 12].map((s) => seancePour('longr', occasionnel, s).dureeMin);
    expect(durees).toEqual([...durees].sort((a, b) => a - b));
    expect(durees[3]).toBeGreaterThan(durees[0]);
  });
  it('réduisent les fractions, jusque dans le fichier de la montre', () => {
    expect(seancePour('frac', occasionnel).nom).toBe('Fractionné 3 × 1 000 m');
    expect(lignesMontre(entrainementPour('frac', { ...profil, niveau: occasionnel }))[1]).toMatch(/^3 ×/);
    expect(lignesMontre(entrainementPour('tempo', { ...profil, niveau: occasionnel }))[1]).toMatch(/^1 ×/);
  });
});

it('un débutant n\'a aucune course rapide dans sa semaine', () => {
  for (const type of ['Hyrox', 'Semi', 'Trail'] as const) for (const seancesParSemaine of [1, 4, 7]) {
    const ids = planSemaine({ ...profil, course: { ...profil.course!, type }, seancesParSemaine, niveau: debutant }).flatMap((e) => e.efforts);
    expect(ids.filter((id) => ['frac', 'cotes', 'tempo'].includes(id))).toEqual([]);
  }
});

describe('musculation', () => {
  it('commence sans barre ni tractions quand on n\'en a jamais fait', () => {
    const noms = [...exercicesPour('bas', { ...profil, niveau: debutant }), ...exercicesPour('haut', { ...profil, niveau: debutant })].map((e) => e.nom);
    expect(noms).toContain('Goblet squat');
    expect(noms.filter((n) => /barre|Tractions|couché/.test(n))).toEqual([]);
  });
  it('ne propose pas de tractions lestées à qui en fait un peu', () => {
    expect(exercicesPour('haut', { ...profil, niveau: occasionnel }).map((e) => e.nom)).toContain('Tractions');
  });
  it('règle la charge sur l\'expérience, le poids et le sexe, jamais sous la barre vide', () => {
    expect(chargeDeDepart(100, true, { niveau: rapide, poidsKg: 75, sexe: 'Homme' })).toBe(100);
    expect(chargeDeDepart(100, true, { niveau: occasionnel, poidsKg: 60, sexe: 'Femme' })).toBe(30);
    expect(chargeDeDepart(45, true, { niveau: occasionnel, poidsKg: 50, sexe: 'Femme' })).toBe(20);
    expect(chargeDeDepart(100, true, {})).toBe(100);
  });
});

it('relit un niveau enregistré, et oublie un niveau abîmé', () => {
  expect(lireNiveau(JSON.parse(JSON.stringify(rapide)))).toEqual(rapide);
  expect(lireNiveau({ ...rapide, course: 'Expert' })).toBeUndefined();
  expect(lireNiveau(undefined)).toBeUndefined();
});
