import { describe, expect, it } from 'vitest';

import { apresEtape, apresCheckIn, apresSeance, avancerJours, commencerPause, joursEcoules, nouveauSuivi } from './index';

describe('jours écoulés', () => {
  it('0 le même jour, même à minuit passé d\'une minute ou à 23 h 59', () => {
    expect(joursEcoules('2026-11-13', new Date(2026, 10, 13, 0, 1))).toBe(0);
    expect(joursEcoules('2026-11-13', new Date(2026, 10, 13, 23, 59))).toBe(0);
  });
  it('1 dès que minuit est passé', () => expect(joursEcoules('2026-11-13', new Date(2026, 10, 14, 0, 1))).toBe(1));
  it('compte plusieurs jours, y compris au changement de mois et d\'année', () => {
    expect(joursEcoules('2026-11-28', new Date(2026, 11, 2, 8))).toBe(4);
    expect(joursEcoules('2026-12-30', new Date(2027, 0, 2, 8))).toBe(3);
  });
  it('compte juste aux changements d\'heure', () => {
    expect(joursEcoules('2026-03-28', new Date(2026, 2, 30, 0, 5))).toBe(2);
    expect(joursEcoules('2026-10-24', new Date(2026, 9, 26, 0, 5))).toBe(2);
  });
  it('ne recule jamais si l\'horloge a reculé', () => expect(joursEcoules('2026-11-13', new Date(2026, 10, 12, 20))).toBe(0));
});

describe('rattrapage des jours', () => {
  it('0 jour : rien ne change', () => {
    const s = apresCheckIn(nouveauSuivi(2));
    expect(avancerJours(s, 0)).toBe(s);
  });
  it('1 jour : la série continue après un check-in', () => {
    expect(avancerJours(apresCheckIn(nouveauSuivi(2)), 1)).toMatchObject({ jourSemaine: 3, serieJours: 1, checkinDuJour: false });
  });
  it('plusieurs jours : la série casse, la semaine finie est archivée', () => {
    const vendredi = apresEtape(apresSeance(apresCheckIn(nouveauSuivi(4)), 400));
    const mardi = avancerJours(vendredi, 4);
    expect(mardi).toMatchObject({
      jourSemaine: 1, serieJours: 0, semaine: 1, pointsSemaine: 0, etapesSemaine: 0, etapesPassees: [1], chargesPassees: [400],
      pointsParJour: [400, 0, 0, 0, 0],
    });
  });
  it('plusieurs semaines : une semaine vide compte aussi', () => {
    expect(avancerJours(apresSeance(nouveauSuivi(0), 300), 15)).toMatchObject({ jourSemaine: 1, semaine: 2, chargesPassees: [300, 0] });
  });
  it('pause en cours : la série et la semaine du plan restent gelées', () => {
    const s = avancerJours(commencerPause(apresCheckIn(nouveauSuivi(5)), 7), 3); // samedi → mardi
    expect(s).toMatchObject({ jourSemaine: 1, pause: 4, reprise: 0, serieJours: 1, semaine: 0, etapesPassees: [] });
  });
  it('pause finie pendant l\'absence : la reprise est déjà entamée', () => {
    const s = avancerJours(commencerPause(nouveauSuivi(0), 3), 5);
    expect(s).toMatchObject({ pause: 0, reprise: 5 });
  });
});
