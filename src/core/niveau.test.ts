import { describe, expect, it } from 'vitest';

import { exercicesPour, kmPremiereSemaine, lireNiveau, maxDepart, planSemaine, seancePour, SEANCES, volumeCourse, volumeDepart, type Niveau, type Profil } from './index';

const profil = (niveau?: Niveau, type: 'Semi' | 'Marathon' = 'Semi', jours = 4): Profil => ({
  prenom: '', age: 30, poidsKg: 75, tailleCm: 180, sexe: 'Homme', course: { type, nom: type, km: 21, date: '2027-06-01' }, enParallele: [], poidsCibleKg: 75,
  seancesParSemaine: jours, lieu: 'Salle complète', materielMaison: [], zonesSensibles: [], niveau,
});
const court = (kmSemaine: number): Niveau => ({ kmSemaine, muscu: 'Un peu' });
const efforts = (p: Profil) => planSemaine(p).flatMap((e) => e.efforts);
const loin = new Date(2026, 11, 1);

describe('niveau en course', () => {
  it('la première semaine ne dépasse pas ce que la personne court déjà', () => {
    for (const jours of [3, 4, 5, 6]) for (const km of [30, 40, 50, 60]) {
      const p = profil(court(km), 'Semi', jours);
      expect(kmPremiereSemaine(p, volumeDepart(p))).toBeLessThanOrEqual(km * 1.05);
    }
  });
  it('plus on court, plus le plan est gros', () => {
    const km = [0, 10, 20, 30, 40, 50, 60, 80].map((k) => { const p = profil(court(k), 'Marathon', 5); return kmPremiereSemaine(p, volumeDepart(p)); });
    for (let i = 1; i < km.length; i++) expect(km[i]).toBeGreaterThanOrEqual(km[i - 1]);
    expect(km.at(-1)).toBeGreaterThan(km[1] * 3);
  });
  it('un débutant court au calme, 20 min au moins', () => {
    const p = profil(court(0));
    for (const id of ['frac', 'cotes', 'tempo'] as const) expect(efforts(p)).not.toContain(id);
    for (const id of efforts(p).filter((x) => SEANCES[x].type === 'course')) {
      const { dureeMin } = seancePour(id, p.course, { semaine: 0, volume: volumeDepart(p) }, loin);
      expect(dureeMin).toBeGreaterThanOrEqual(20);
      expect(dureeMin).toBeLessThanOrEqual(35);
    }
  });
  it('moins de répétitions, et le nom le dit', () => {
    expect(seancePour('frac', null, { semaine: 0, volume: 0.6 })).toMatchObject({ nom: 'Fractionné 3 × 1 000 m', fois: 3, dureeMin: 45, km: 8.5 });
    expect(seancePour('frac', null, { semaine: 0, volume: 1.5 })).toEqual(SEANCES.frac);
  });
  it('sans réponse, rien ne change ; après une mise à jour, la montée repart de là', () => {
    expect(volumeDepart(profil())).toBe(1);
    expect(volumeCourse(8, null, 8)).toBe(volumeCourse(0));
  });
});

describe('niveau en musculation', () => {
  const p = (niveau?: Niveau) => profil(niveau);
  it('part plus bas pour un débutant complet, plus haut pour un habitué', () => {
    const [jamais, peu, souvent] = (['Jamais', 'Un peu', 'Régulièrement'] as const).map((muscu) => maxDepart('squat', p({ kmSemaine: 20, muscu })));
    expect([Math.round(jamais), Math.round(peu), Math.round(souvent)]).toEqual([61, 76, 103]);
  });
  it('utilise la charge connue, sans demander de la régler', () => {
    const connu = p({ kmSemaine: 20, muscu: 'Régulièrement', squatKg: 120 });
    const squat = exercicesPour('complet', connu, { semaine: 4 })[0];
    expect(squat).toMatchObject({ nom: 'Squat barre', reps: 5, chargeKg: 112.5 });
    expect(squat.aCaler).toBeUndefined();
    expect(exercicesPour('complet', connu, { semaine: 4 })[1].aCaler).toBe(true);
    expect(exercicesPour('complet', connu, { semaine: 0 })[0].reps).toBe(5);
    expect(maxDepart('couche', connu)).toBeCloseTo((120 / 0.9) * 0.667 * 0.9, 0);
  });
  it('relit seulement un niveau valable', () => {
    expect(lireNiveau({ kmSemaine: 20, muscu: 'Jamais' })).toEqual({ kmSemaine: 20, muscu: 'Jamais' });
    for (const x of [null, undefined, {}, { kmSemaine: '20', muscu: 'Jamais' }, { kmSemaine: 20, muscu: 'Oui' }]) expect(lireNiveau(x)).toBeUndefined();
  });
});
