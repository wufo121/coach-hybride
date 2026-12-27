import { describe, expect, it } from 'vitest';

import {
  ajusterExercices, ajusterSeance, apresEtape, apresSaut, apresCheckIn, bilanSemaines, commencerPause, conseilFeuRouge, lendemain,
  nouveauSuivi, reprendre, SEANCES,
} from './index';

describe('version courte et reprise', () => {
  it('la version courte dure moins de la moitié, 20 min au moins', () => {
    expect(ajusterSeance(SEANCES.bas, 'courte').dureeMin).toBe(25);
    expect(ajusterSeance(SEANCES.easy, 'courte').dureeMin).toBe(20);
    expect(ajusterSeance(SEANCES.recov, 'courte').dureeMin).toBe(20); // jamais plus long que prévu
    expect(ajusterSeance(SEANCES.longr, 'courte').km).toBeLessThan(SEANCES.longr.km!);
  });
  it('la reprise fait 70 %', () => expect(ajusterSeance(SEANCES.longr, 'reprise').dureeMin).toBe(70));
  it('allège les exercices', () => {
    const ex = [1, 2, 3, 4].map((i) => ({ nom: `e${i}`, series: 5, reps: 5, chargeKg: 100, reposSec: 90, geste: 'squat' as const, consigne: '' }));
    expect(ajusterExercices(ex, 'courte')).toHaveLength(3);
    expect(ajusterExercices(ex, 'courte')[0].series).toBe(3);
    expect(ajusterExercices(ex, 'reprise')[0]).toMatchObject({ series: 4, chargeKg: 90 });
  });
});

describe('feu rouge', () => {
  it('douleur : repos complet ; sinon récup', () => {
    expect(conseilFeuRouge(2).recup).toBe(false);
    expect(conseilFeuRouge(0).recup).toBe(true);
  });
});

describe('pause', () => {
  it('gèle la série et la semaine du plan, puis enchaîne une semaine de reprise', () => {
    let s = commencerPause(apresCheckIn(nouveauSuivi(5)), 3);
    s = lendemain(s); // samedi → dimanche, sans check-in
    expect(s.serieJours).toBe(1);
    s = lendemain(s); // dimanche → lundi
    expect(s.semaine).toBe(0);
    s = lendemain(s); // fin de la pause
    expect(s.pause).toBe(0);
    expect(s.reprise).toBe(7);
  });
  it('on peut reprendre plus tôt', () => expect(reprendre(commencerPause(nouveauSuivi(), 7))).toMatchObject({ pause: 0, reprise: 7 }));
  it('archive les étapes de la semaine, et oublie les séances sautées', () => {
    let s = apresSaut(apresEtape(apresEtape(nouveauSuivi(6))), 1);
    s = lendemain(s);
    expect(s.etapesPassees).toEqual([2]);
    expect(s).toMatchObject({ etapesSemaine: 0, sauteesSemaine: 0 });
  });
});

describe('bilan du dimanche', () => {
  const base = { etapesParSemaine: 4, seancesParSemaine: 4, bornesAvantCourse: null, joursAvantCourse: null };
  it('propose un jour de moins après 2 semaines sous la moitié', () => {
    expect(bilanSemaines({ ...base, etapesPassees: [1, 1] })?.proposerJours).toBe(3);
    expect(bilanSemaines({ ...base, etapesPassees: [1, 3] })).toBeNull();
  });
  it('prévient si la course est trop proche pour le rythme réel', () => {
    const b = bilanSemaines({ ...base, etapesPassees: [2, 2], bornesAvantCourse: 1000, joursAvantCourse: 56 });
    expect(b?.messages.some((m) => m.includes('finir sereinement'))).toBe(true);
    expect(bilanSemaines({ ...base, etapesPassees: [4, 4], bornesAvantCourse: 750, joursAvantCourse: 56 })).toBeNull();
  });
});
