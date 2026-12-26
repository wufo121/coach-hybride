import { describe, expect, it } from 'vitest';

import { caseSommet, casesAvantRefuge, etatRefuge, paysageDeLaSemaine, placerObjectif, refugesAllumes } from './index';

describe('sentier', () => {
  it('va de la vallée aux neiges, quelle que soit la longueur du plan', () => {
    for (const sommet of [11, 40, 64, 200]) {
      const semaineSommet = Math.floor(sommet / 4);
      const paysages = Array.from({ length: semaineSommet + 1 }, (_, s) => paysageDeLaSemaine(s, 4, sommet));
      expect(paysages[0]).toBe(0);
      expect(paysages[paysages.length - 1]).toBe(5);
      expect([...paysages].sort((a, b) => a - b)).toEqual(paysages); // on ne redescend jamais
    }
  });
  it('continue après le sommet, et marche sans objectif', () => {
    expect(paysageDeLaSemaine(3, 4, 11)).toBe(0);
    expect(paysageDeLaSemaine(7, 4, null)).toBe(1);
    expect(paysageDeLaSemaine(0, 4, 2)).toBe(5);
  });
  it('prend la course comme sommet, sinon l\'objectif le plus lointain', () => {
    const a = placerObjectif('Squat', 14, 0, 7, 'a');
    const b = placerObjectif('Poids', 28, 0, 7, 'b');
    expect(caseSommet([])).toBeNull();
    expect(caseSommet([a, b])).toBe(28);
    expect(caseSommet([b, placerObjectif('Semi', 21, 0, 7, 'course')])).toBe(21);
  });
  it('allume le refuge quand toute la semaine est faite, pas quand une case est sautée', () => {
    expect(etatRefuge(0, 4, 3, [])).toBe('avenir');
    expect(etatRefuge(0, 4, 4, [])).toBe('allume');
    expect(etatRefuge(0, 4, 4, [2])).toBe('eteint');
    expect(etatRefuge(1, 4, 8, [2])).toBe('allume');
    expect(refugesAllumes(4, 13, [2])).toBe(2);
    expect(casesAvantRefuge(3, 4)).toBe(1);
    expect(casesAvantRefuge(4, 4)).toBe(4);
  });
});
