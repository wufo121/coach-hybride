import { describe, expect, it } from 'vitest';

import {
  apresCheckIn, apresSeance, besoinsDuJour, besoinsMoyens, borner, calculerFeu, dateDansSemaines, dateLocale,
  donneesDemo, lendemain, libelleCourse, nouveauSuivi, pluriel, ratioDuSuivi, rythme, type Profil, type Suivi,
} from './index';

const jours = (s: Suivi, n: number, points = 0) => {
  let x = s;
  for (let i = 0; i < n; i++) x = lendemain(apresSeance(apresCheckIn(x), points));
  return x;
};

describe('série de jours', () => {
  it('refaire le check-in le même jour ne rallonge pas la série', () => {
    const s = apresCheckIn(apresCheckIn(nouveauSuivi(0)));
    expect(s.serieJours).toBe(1);
  });
  it('augmente chaque jour avec check-in', () => {
    expect(apresCheckIn(lendemain(apresCheckIn(nouveauSuivi(0)))).serieJours).toBe(2);
  });
  it('repart à zéro après un jour sans check-in', () => {
    const s = lendemain(lendemain(apresCheckIn(nouveauSuivi(0))));
    expect(s.serieJours).toBe(0);
  });
});

describe('semaine', () => {
  it('cumule les points et les séances', () => {
    const s = apresSeance(apresSeance(nouveauSuivi(0), 300), 200);
    expect(s).toMatchObject({ pointsSemaine: 500, seancesSemaine: 2 });
  });
  it('se remet à zéro le lundi et archive la semaine finie', () => {
    const s = lendemain(apresSeance(nouveauSuivi(6), 400)); // dimanche -> lundi
    expect(s).toMatchObject({ jourSemaine: 0, pointsSemaine: 0, seancesSemaine: 0, chargesPassees: [400] });
  });
  it('ne se remet pas à zéro en milieu de semaine', () => {
    expect(lendemain(apresSeance(nouveauSuivi(2), 400)).pointsSemaine).toBe(400);
  });
});

describe('ratio de charge', () => {
  it('reste inconnu sans semaine complète d\'historique', () => {
    expect(ratioDuSuivi(jours(nouveauSuivi(0), 9, 300))).toBeNull();
  });
  it('vaut environ 1 quand la charge est stable', () => {
    // 20 jours passés + la séance d'aujourd'hui : 3 semaines pleines à 300 points par jour.
    expect(ratioDuSuivi(apresSeance(jours(nouveauSuivi(0), 20, 300), 300))).toBeCloseTo(1, 2);
  });
  it('monte quand la charge double', () => {
    const s = jours(jours(nouveauSuivi(0), 21, 200), 7, 400);
    expect(ratioDuSuivi(s)!).toBeGreaterThan(1.5);
  });
});

describe('feu : la douleur passe en premier', () => {
  it('cite toutes les raisons, la gêne en premier', () => {
    const feu = calculerFeu({ sommeil: 1, courbatures: 0, douleur: 1, stress: 2, zoneDouleur: 'Genou' });
    expect(feu.raison).toBe('Gêne genou + sommeil moyen + stress élevé');
    expect(feu.cle).toBe('Gêne genou, sommeil moyen et stress élevé');
  });
  it('reprend les mots de la réponse', () => {
    expect(calculerFeu({ sommeil: 1, courbatures: 2, douleur: 0, stress: 0 })).toMatchObject({ niveau: 'orange', cle: 'Sommeil moyen et courbatures marquées' });
  });
});

describe('profil et textes', () => {
  it('borne les valeurs comme le backend', () => {
    expect(borner('age', 91)).toBe(90);
    expect(borner('poidsKg', 34)).toBe(35);
    expect(borner('tailleCm', 175)).toBe(175);
  });
  it('donne la date locale, sans décalage UTC', () => {
    expect(dateLocale(new Date(2026, 10, 13, 0, 30))).toBe('2026-11-13');
    expect(dateDansSemaines(2, new Date(2026, 10, 13, 0, 30))).toBe('2026-11-27');
  });
  it('accorde au pluriel', () => {
    expect(pluriel(1, 'séance')).toBe('1 séance');
    expect(pluriel(3, 'séance')).toBe('3 séances');
  });
});

describe('besoins moyens', () => {
  it('se situent entre un jour de repos et un jour de séance', () => {
    const profil: Profil = {
      prenom: 'A', age: 25, poidsKg: 75, tailleCm: 180, sexe: 'Homme', course: null, enParallele: [], poidsCibleKg: 75,
      seancesParSemaine: 4, lieu: 'Salle complète', materielMaison: [], zonesSensibles: [],
    };
    const b = besoinsMoyens(profil);
    expect(b.kcal).toBeGreaterThan(besoinsDuJour(profil, null).kcal);
    expect(b.proteinesG * 4 + b.glucidesG * 4 + b.lipidesG * 9).toBeCloseTo(b.kcal, -1);
  });
});

describe('nom de l\'objectif course', () => {
  it('ne répète pas la distance', () => {
    expect(libelleCourse({ type: '10 km', nom: '10 km', km: 10, date: '2027-03-01' })).toBe('10 km');
    expect(libelleCourse({ type: 'Ultra-trail', nom: 'UTMB', km: 140, date: '2027-08-27' })).toBe('UTMB 140 km');
    expect(libelleCourse({ type: 'Hyrox', nom: 'Hyrox Paris', km: 0, date: '2027-03-01' })).toBe('Hyrox Paris');
  });
});

describe('données de démo (mode dev)', () => {
  it('remplissent 4 semaines et donnent un rythme calculable', () => {
    const { suivi, seances } = donneesDemo({ course: null, seancesParSemaine: 4, enParallele: [] }, 4, 4); // un vendredi
    expect(suivi.jourSemaine).toBe(4);
    expect(suivi.chargesPassees).toHaveLength(4);
    expect(suivi.serieJours).toBe(32);
    expect(seances.length).toBe(4 * 4 + 3); // lundi, mardi, jeudi de cette semaine
    expect(rythme(ratioDuSuivi(suivi)!)).toBe('Bien dosé');
  });
});
