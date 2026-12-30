import { describe, expect, it } from 'vitest';
import { adapterSeance, denivelesTrail, kmEffort, partDePente, penteCourse, planSemaine, repereDenivele, SEANCES, seancePour, type Profil } from './index';

const course = (km: number, denivele?: number): NonNullable<Profil['course']> => ({ type: 'Trail', nom: 'Trail', km, date: '2027-06-01', denivele });
const profil = (c: Profil['course']) => ({ course: c, seancesParSemaine: 5, enParallele: [] });
const loin = new Date(2027, 0, 1);
const proche = new Date(2027, 4, 25);

describe('dénivelé', () => {
  it('compte 100 m de montée comme 1 km de plat', () => {
    expect(kmEffort(50, 2500)).toBe(75);
    expect(penteCourse(course(50, 2500))).toBe(50);
    expect(penteCourse(course(50))).toBeNull();
    expect(penteCourse({ ...course(42, 100), type: 'Marathon' })).toBeNull();
  });
  it('rapproche la sortie longue de la pente de la course, à effort égal', () => {
    const c = course(50, 3000);
    const [tot, tard] = [seancePour('long', c, loin), seancePour('long', c, proche)];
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
  it('garde les règles du feu', () => {
    expect(adapterSeance('long', 'vert', course(50, 3000))?.denivele).not.toBe(SEANCES.long.denivele);
    expect(adapterSeance('long', 'rouge', course(50, 3000))?.id).toBe('recov');
  });
  it('propose des dénivelés qui vont avec la distance', () => {
    for (const km of [10, 40, 140, 350]) expect(denivelesTrail(km)).toContain(repereDenivele(km));
    expect(denivelesTrail(40).at(-1)).toBe(4000);
  });
});
