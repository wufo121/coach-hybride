import { describe, expect, it } from 'vitest';
import { adapterSeance, coutMontee, denivelesTrail, kmEffort, partDePente, penteCourse, planSemaine, repereDenivele, SEANCES, seancePour, type Profil } from './index';

const course = (km: number, denivele?: number): NonNullable<Profil['course']> => ({ type: 'Trail', nom: 'Trail', km, date: '2027-06-01', denivele });
const profil = (c: Profil['course']) => ({ course: c, seancesParSemaine: 5, enParallele: [] });
const loin = new Date(2027, 0, 1);
const proche = new Date(2027, 4, 17); // 15 jours avant : toute la pente, pas encore de relâche

describe('dénivelé', () => {
  it('compte la montée plus cher quand la sortie est longue', () => {
    expect([coutMontee(10, 30), coutMontee(20, 30), coutMontee(50, 30)].map((x) => Math.round(x * 100))).toEqual([43, 56, 73]);
    expect(kmEffort(50, 2500)).toBeCloseTo(67, 0);
    expect([kmEffort(10, 0), kmEffort(0, 500)]).toEqual([10, 0]);
    expect(coutMontee(350, 30)).toBe(1);
    expect(penteCourse(course(50, 2500))).toBe(50);
    expect(penteCourse(course(50))).toBeNull();
    expect(penteCourse({ ...course(42, 100), type: 'Marathon' })).toBeNull();
  });
  it('rapproche la sortie longue de la pente de la course, à effort égal', () => {
    const c = course(50, 3000);
    const [tot, tard] = [seancePour('long', c, { semaine: 0 }, loin), seancePour('long', c, { semaine: 0 }, proche)];
    expect(tard.denivele!).toBeGreaterThan(tot.denivele!);
    expect(tard.km!).toBeLessThan(tot.km!);
    const catalogue = kmEffort(SEANCES.long.km!, SEANCES.long.denivele!);
    for (const s of [tot, tard]) expect(Math.abs(kmEffort(s.km!, s.denivele!) - catalogue)).toBeLessThan(1);
    expect(tard.denivele! / tard.km!).toBeCloseTo(60, -1);
    expect([partDePente(200), partDePente(49), partDePente(7)]).toEqual([0.5, 0.75, 1]);
  });
  it('ne change rien hors trail, ou sans dénivelé connu', () => {
    expect(seancePour('long', course(50))).toEqual(SEANCES.long);
    expect(seancePour('ef45', course(50, 3000))).toEqual(SEANCES.ef45);
    expect(seancePour('long', null)).toEqual(SEANCES.long);
  });
  it('remplace les côtes par du fractionné sur un trail roulant', () => {
    const ids = (d?: number) => planSemaine(profil(course(40, d))).flatMap((e) => e.efforts);
    expect(ids(400)).toContain('frac');
    expect(ids(400)).not.toContain('cotes');
    expect(ids(2000)).toContain('cotes');
    expect(ids(2000)).toEqual(ids());
    expect(ids(400)).toHaveLength(ids(2000).length);
  });
  it('allonge les courses faciles semaine après semaine, puis relâche avant la course', () => {
    const c = course(80, 3000);
    const efforts = [0, 1, 2, 3, 4].map((s) => { const x = seancePour('long', c, { semaine: s }, loin); return kmEffort(x.km!, x.denivele!); });
    expect(efforts[2]).toBeGreaterThan(efforts[0]);
    expect(efforts[3]).toBeLessThan(efforts[0]);
    expect(efforts[4]).toBeGreaterThan(efforts[2] - 0.5);
    expect(seancePour('long', c, { semaine: 10 }, new Date(2027, 4, 28)).dureeMin).toBeLessThan(seancePour('long', c, { semaine: 10 }, loin).dureeMin * 0.6);
    expect(seancePour('cotes', c, { semaine: 10 }, loin)).toEqual(SEANCES.cotes);
  });
  it('ne dépasse pas la course : sortie longue limitée sur un trail court, un 10 km ou un semi', () => {
    const x = seancePour('long', course(15, 500), { semaine: 10 }, loin);
    expect(kmEffort(x.km!, x.denivele!)).toBeLessThan(kmEffort(15, 500));
    expect(seancePour('longr', { type: '10 km', nom: '', km: 10, date: '2027-06-01' }, { semaine: 10 }, loin).km).toBe(12);
    expect(seancePour('longr', { type: 'Marathon', nom: '', km: 42, date: '2027-06-01' }, { semaine: 10 }, loin).km).toBeGreaterThan(24);
  });
  it('garde les règles du feu', () => {
    expect(adapterSeance('long', 'vert', course(50, 3000))?.denivele).not.toBe(SEANCES.long.denivele);
    expect(adapterSeance('long', 'rouge', course(50, 3000))?.id).toBe('recov');
  });
  it('propose des dénivelés qui vont avec la distance', () => {
    for (const km of [10, 40, 140, 350]) expect(denivelesTrail(km)).toContain(repereDenivele(km));
    expect(denivelesTrail(40).at(-1)).toBe(4000);
  });
});
