import { describe, expect, it } from 'vitest';

import {
  adapterSeance, besoinsDuJour, calculerFeu, construireSemaine, exercicesPour, joursAvantCourse,
  maxEstime, pointsEffort, ratioCharge, rythme, SEANCES,
} from './index';
import type { Profil } from './types';

const antoine: Profil = {
  prenom: 'Antoine', age: 23, poidsKg: 75, tailleCm: 180, sexe: 'Homme',
  course: { type: 'Ultra-trail', nom: 'UTMB', km: 140, date: '2027-08-27' },
  enParallele: ['Plus de muscle'], poidsCibleKg: 78, seancesParSemaine: 6,
  lieu: 'Salle complète', materielMaison: [], zonesSensibles: [],
};

describe('feu du jour', () => {
  it('est vert quand tout va bien', () => {
    expect(calculerFeu({ sommeil: 2, courbatures: 0, douleur: 0, stress: 0 }).niveau).toBe('vert');
  });
  it('passe orange avec un sommeil moyen et un stress élevé', () => {
    const feu = calculerFeu({ sommeil: 1, courbatures: 1, douleur: 0, stress: 2 }, { sommeilMontreH: 5 + 40 / 60 });
    expect(feu.niveau).toBe('orange');
    expect(feu.raison).toBe('5 h 40 de sommeil + stress élevé');
  });
  it('passe rouge dès qu\'une douleur nette est signalée', () => {
    expect(calculerFeu({ sommeil: 2, courbatures: 0, douleur: 2, stress: 0 }).niveau).toBe('rouge');
  });
  it('tient compte d\'une charge qui monte trop vite', () => {
    expect(calculerFeu({ sommeil: 1, courbatures: 0, douleur: 0, stress: 0 }, { ratio: 1.4 }).niveau).toBe('orange');
  });
});

describe('effort', () => {
  it('compte minutes × difficulté', () => expect(pointsEffort(60, 8)).toBe(480));
  it('calcule le ratio et le rythme', () => {
    const ratio = ratioCharge(2220, [1480, 2180, 2390, 2520]);
    expect(ratio).toBeCloseTo(1.04, 2);
    expect(rythme(ratio)).toBe('Bien dosé');
    expect(rythme(1.45)).toBe('Trop vite');
  });
  it('estime le max au squat', () => expect(maxEstime(100, 5)).toBe(117));
});

describe('plan', () => {
  it('construit une semaine trail avec sortie longue et rando-course', () => {
    expect(construireSemaine(antoine)).toEqual(['ef45', 'bas', 'haut', 'cotes', null, 'long', 'rando']);
  });
  it('retire le dimanche si on veut 5 séances', () => {
    expect(construireSemaine({ ...antoine, seancesParSemaine: 5 })[6]).toBeNull();
  });
  it('adapte la séance au feu', () => {
    expect(adapterSeance('cotes', 'vert')?.id).toBe('cotes');
    expect(adapterSeance('cotes', 'orange')?.id).toBe('easy');
    expect(adapterSeance('ef45', 'orange')?.id).toBe('ef45');
    expect(adapterSeance('cotes', 'rouge')?.id).toBe('recov');
    expect(adapterSeance('bas', 'orange')?.id).toBe('leger');
    expect(adapterSeance('haut', 'rouge')?.id).toBe('leger');
    expect(adapterSeance('bas', 'vert')?.id).toBe('bas');
    expect(adapterSeance(null, 'vert')).toBeNull();
  });
  it('compte les jours avant la course', () => {
    expect(joursAvantCourse('2027-01-09', new Date(2026, 10, 12))).toBe(58);
  });
});

describe('exercices', () => {
  it('passe en 4 × 10 pour l\'objectif muscle', () => {
    const squat = exercicesPour('bas', antoine)[0];
    expect(squat).toMatchObject({ nom: 'Squat barre', series: 4, reps: 10, chargeKg: 80 });
  });
  it('remplace par le matériel de la maison', () => {
    const maison = { ...antoine, lieu: 'Maison' as const, materielMaison: ['Kettlebell'], enParallele: [] };
    expect(exercicesPour('bas', maison)[0].nom).toBe('Goblet squat');
    expect(exercicesPour('haut', { ...maison, materielMaison: [] })[0].nom).toBe('Pompes');
  });
});

describe('nutrition', () => {
  it('donne 2 800 kcal un jour d\'endurance facile avec objectif muscle', () => {
    const b = besoinsDuJour(antoine, SEANCES.easy);
    expect(b.kcal).toBe(2800);
    expect(b.proteinesG).toBe(165);
    expect(b.proteinesG * 4 + b.glucidesG * 4 + b.lipidesG * 9).toBeCloseTo(2800, -1);
  });
  it('applique le plancher de sécurité en perte de poids', () => {
    const b = besoinsDuJour({ ...antoine, enParallele: ['Perte de poids'], poidsCibleKg: 70 }, null);
    expect(b.plancherAtteint).toBe(false);
    expect(b.kcal).toBe(2150);
  });
});
