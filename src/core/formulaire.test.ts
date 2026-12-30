import { describe, expect, it } from 'vitest';

import {
  choisirCourse, choisirDistance, dateDansJours, dateLisible, delaiLisible, distancesTrail, grilleMois, manqueObjectif, manqueToi, mesureSuivante, MESURES, moisDepuis,
  poidsVisables, REPONSES_VIDES, versProfil, type Reponses,
} from './index';

const toi: Reponses = { ...REPONSES_VIDES, prenom: ' Antoine ', sexe: 'Homme', age: 32, poidsKg: 82, tailleCm: 180, consentement: true, kmSemaine: 30, muscu: 'Un peu' };
const pret: Reponses = { ...choisirCourse(toi, 'Semi'), date: '2027-05-23' };

describe('agenda', () => {
  it('commence la semaine le lundi', () => {
    // Le 1er avril 2027 est un jeudi, le 1er août un dimanche (six cases vides).
    expect(grilleMois({ annee: 2027, mois: 3 }).slice(0, 5)).toEqual([null, null, null, '2027-04-01', '2027-04-02']);
    expect(grilleMois({ annee: 2027, mois: 7 }).indexOf('2027-08-01')).toBe(6);
  });
  it("remplit des semaines entières, sans jour en double, même au changement d'heure", () => {
    for (let mois = 0; mois < 12; mois++) {
      const cases = grilleMois({ annee: 2027, mois });
      expect(cases.length % 7).toBe(0);
      expect(new Set(cases.filter(Boolean)).size).toBe(new Date(2027, mois + 1, 0).getDate());
    }
  });
  it('connaît les années bissextiles', () => {
    expect(grilleMois({ annee: 2028, mois: 1 })).toContain('2028-02-29');
    expect(grilleMois({ annee: 2027, mois: 1 })).not.toContain('2027-02-29');
  });
  it("passe d'une année à l'autre", () => {
    expect(moisDepuis('2026-12-27', 3)).toEqual([{ annee: 2026, mois: 11 }, { annee: 2027, mois: 0 }, { annee: 2027, mois: 1 }]);
    expect(moisDepuis('2026-12-27').at(-1)).toEqual({ annee: 2028, mois: 10 });
    expect(dateDansJours(14, new Date(2026, 11, 27))).toBe('2027-01-10');
  });
  it("ne se trompe pas de jour aux changements d'heure ni tard le soir", () => {
    expect(dateDansJours(1, new Date(2027, 2, 27, 23, 59))).toBe('2027-03-28');
    expect(dateDansJours(1, new Date(2027, 9, 30, 23, 59))).toBe('2027-10-31');
    expect(delaiLisible('2027-04-18', new Date(2026, 11, 27, 23, 30))).toBe('dans 16 semaines');
  });
  it('écrit la date et le délai', () => {
    expect(dateLisible('2027-04-18')).toBe('dimanche 18 avril 2027');
    expect(dateLisible('2027-08-01')).toBe('dimanche 1er août 2027');
    const d = new Date(2027, 0, 1);
    expect(['2027-01-01', '2027-01-02', '2027-01-11', '2027-01-15'].map((x) => delaiLisible(x, d))).toEqual(["aujourd'hui", 'dans 1 jour', 'dans 10 jours', 'dans 2 semaines']);
  });
});

describe('formulaire de départ', () => {
  it("ne remplit rien d'avance et dit ce qui manque", () => {
    expect(manqueToi(REPONSES_VIDES)).toMatch(/prénom/);
    expect(manqueToi({ ...toi, poidsKg: null })).toBe('Choisis ton poids.');
    expect(manqueToi({ ...toi, tailleCm: null })).toBe('Choisis ta taille.');
    expect(manqueToi({ ...toi, consentement: false })).toMatch(/accord/);
    expect(manqueToi(toi)).toBeNull();
    expect(manqueObjectif(toi)).toMatch(/course/);
    expect(manqueObjectif(choisirCourse(toi, 'Semi'))).toMatch(/date/);
    expect(manqueObjectif(choisirCourse(toi, 'aucune'))).toBeNull();
  });
  it('enchaîne âge, poids, taille', () => {
    expect(mesureSuivante(REPONSES_VIDES)).toBe('age');
    expect(mesureSuivante({ ...REPONSES_VIDES, age: 32 })).toBe('poidsKg');
    expect(mesureSuivante(toi)).toBeNull();
    for (const m of MESURES) expect(m.valeurs).toContain(m.repere);
  });
  it('donne un profil complet', () => {
    expect(versProfil(pret)).toMatchObject({ prenom: 'Antoine', age: 32, poidsKg: 82, poidsCibleKg: 82, seancesParSemaine: 4, course: { type: 'Semi', nom: 'Semi', km: 21, date: '2027-05-23' } });
    expect(versProfil({ ...choisirCourse(toi, 'aucune'), date: '2027-05-23' })?.course).toBeNull();
    expect(versProfil(toi)).toBeNull();
    expect(versProfil({ ...pret, materiel: ['Banc'] })?.materielMaison).toEqual([]);
  });
  it('garde la date quand on change de course, et propose la distance de départ', () => {
    expect(choisirCourse(pret, 'Marathon')).toMatchObject({ date: '2027-05-23', km: 42 });
    for (const c of ['Trail', 'Ultra-trail'] as const) expect(distancesTrail(c)).toContain(choisirCourse(toi, c).km);
  });
  it('demande le dénivelé pour un trail, et seulement pour un trail', () => {
    const trail: Reponses = { ...choisirCourse(toi, 'Trail'), date: '2027-05-23' };
    expect(manqueObjectif(trail)).toMatch(/dénivelé/);
    expect(versProfil(trail)).toBeNull();
    expect(versProfil({ ...trail, denivele: 2000 })?.course).toMatchObject({ km: 40, denivele: 2000 });
    expect(versProfil({ ...trail, denivele: 0 })?.course?.denivele).toBe(0);
    expect(versProfil(pret)?.course).not.toHaveProperty('denivele');
    expect(choisirDistance({ ...trail, denivele: 2000 }, 60)).toMatchObject({ km: 60, denivele: null });
    expect(choisirDistance({ ...trail, denivele: 2000 }, 40).denivele).toBe(2000);
  });
  it('ne propose que des poids visés sans danger, et seulement à qui veut changer', () => {
    expect(poidsVisables(toi)[0]).toBe(60);
    expect(versProfil({ ...pret, poidsCibleKg: 76 })?.poidsCibleKg).toBe(82);
    expect(versProfil({ ...pret, enParallele: ['Perte de gras'], poidsCibleKg: 76 })?.poidsCibleKg).toBe(76);
    expect(versProfil({ ...pret, enParallele: ['Perte de gras'], poidsCibleKg: 35 })?.poidsCibleKg).toBe(60);
  });
});
