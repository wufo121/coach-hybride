import { describe, expect, it } from 'vitest';

import { comparerSoi, DERNIERE_MARCHE, peutSauter, rangMonte, rangPour, seancesPourMonter, seuilMarche } from './index';

describe('rangs', () => {
  it('commence en Sentier I et monte par divisions', () => {
    expect(rangPour(0)).toMatchObject({ nom: 'Sentier I', palier: 0, reste: 500, prochain: 'Sentier II' });
    expect(rangPour(500).nom).toBe('Sentier II');
    expect(rangPour(seuilMarche(3)).nom).toBe('Forêt I');
    expect(rangPour(seuilMarche(3) - 1).nom).toBe('Sentier III');
  });
  it('donne l’avancement vers la marche suivante', () => {
    expect(rangPour(250).progression).toBeCloseTo(0.5);
  });
  it('finit en Légende', () => {
    const r = rangPour(seuilMarche(DERNIERE_MARCHE) + 10_000);
    expect(r).toMatchObject({ nom: 'Légende', division: null, progression: 1, reste: 0, prochain: null });
  });
  it('détecte une montée de rang', () => {
    expect(rangMonte(450, 520)).toBe('Sentier II');
    expect(rangMonte(520, 600)).toBeNull();
  });
  it('estime les séances pour monter', () => expect(seancesPourMonter(340, 250)).toBe(2));
});

describe('comparaison avec soi', () => {
  it('cette semaine contre la moyenne', () => {
    expect(comparerSoi(1100, [1000, 1000, 1000, 1000])[0]).toMatchObject({ valeur: '+10 %', hausse: true });
  });
  it('4 semaines contre les 4 d’avant', () => {
    const c = comparerSoi(0, [800, 800, 800, 800, 1000, 1000, 1000, 1000]);
    expect(c[1]).toMatchObject({ valeur: '+25 %', hausse: true });
  });
  it('rien sans historique', () => expect(comparerSoi(500, [])).toEqual([]));
});

describe('sauter une case', () => {
  it('possible dans la semaine, pas pour prendre de l’avance', () => {
    expect(peutSauter({ caseActuelle: 3, casesParSemaine: 4, semaine: 0, effortsDuJour: 2 })).toBe(true);
    expect(peutSauter({ caseActuelle: 4, casesParSemaine: 4, semaine: 0, effortsDuJour: 0 })).toBe(false);
  });
});
