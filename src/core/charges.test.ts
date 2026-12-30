import { describe, expect, it } from 'vitest';

import {
  chargePour, exercicesPour, maxApresSeance, maxDepart, maxEstime, maxisApres, maxisDe, partDuMax, planSemaine, prescrire, SEANCES, semaineAllegee, volumeCourse,
  type IdSeance, type Profil, type ProfilForce, type SeanceGuidee, type TypeCourse,
} from './index';

const moi: ProfilForce = { lieu: 'Salle complète', materielMaison: [], enParallele: [], sexe: 'Homme', age: 30, poidsKg: 75 };
const nomme = (nom: string, id: SeanceGuidee, p = moi, a = { semaine: 4, maxis: {} as Record<string, number> }) => exercicesPour(id, p, a).find((e) => e.nom === nom)!;

describe('charges', () => {
  it('plus de répétitions, moins de charge, et les jambes tiennent plus longtemps', () => {
    expect(partDuMax(1, true)).toBe(1);
    expect(partDuMax(10, true)).toBeCloseTo(0.8);
    expect(partDuMax(10, false)).toBeLessThan(partDuMax(10, true));
    expect(partDuMax(50, true)).toBe(0.6);
    for (let r = 2; r < 21; r++) expect(partDuMax(r, false)).toBeLessThan(partDuMax(r - 1, false));
  });
  it('faire la séance prévue redonne le même max', () => {
    const kg = 120 * partDuMax(7, true);
    expect(maxEstime(kg, 7, true)).toBe(120);
    expect(chargePour(120, 5, 2, true)).toBe(102.5);
  });
  it('part bas, selon le sexe, l’âge et le poids', () => {
    expect(maxDepart('squat', moi)).toBe(76);
    expect(maxDepart('squat', { ...moi, sexe: 'Femme', poidsKg: 62 })).toBe(53);
    expect(maxDepart('squat', { ...moi, age: 60 })).toBeLessThan(76);
    expect(nomme('Squat barre', 'bas', moi, { semaine: 0, maxis: {} })).toMatchObject({ series: 3, reps: 8, chargeKg: 57.5, reserve: 3, aCaler: true });
  });
  it('s’adapte à ce qui a été fait', () => {
    const prevu = { reps: 5, chargeKg: 100, reserve: 2 };
    const serie = (reps: number, chargeKg = 100) => ({ reps, chargeKg, prevu });
    const max = 100 / partDuMax(7, true);
    expect(maxApresSeance(undefined, [serie(5)], 9, true)).toBeCloseTo(max, 0);
    expect(maxApresSeance(max, [serie(5), serie(5)], 6, true)! / max).toBeCloseTo(1.02, 2);
    expect(maxApresSeance(max, [serie(5), serie(5)], 9, true)! / max).toBeCloseTo(1, 2);
    expect(maxApresSeance(max, [serie(5), serie(3)], 9, true)!).toBeLessThan(max * 1.001);
    expect(maxApresSeance(max, [serie(2), serie(2)], 9, true)!).toBeLessThan(max);
    expect(maxApresSeance(max, [serie(5, 60)], 6, true)! / max).toBeCloseTo(0.9, 2);
    expect(maxApresSeance(max, [serie(15)], 6, true)! / max).toBeCloseTo(1.1, 2);
    expect(maxApresSeance(max, [], 6, true)).toBe(max);
  });
  it('la séance suivante part de la charge réglée la première fois', () => {
    const ex = nomme('Squat barre', 'bas', moi, { semaine: 0, maxis: {} });
    const prevu = { reps: ex.reps, chargeKg: ex.chargeKg, reserve: ex.reserve! };
    const maxis = maxisApres({}, [{ exercice: ex.nom, reps: 8, chargeKg: 90, prevu }], 7);
    expect(nomme('Squat barre', 'bas', moi, { semaine: 1, maxis })).toMatchObject({ chargeKg: 90 });
    expect(nomme('Squat barre', 'bas', moi, { semaine: 1, maxis }).aCaler).toBeUndefined();
  });
  it('un ancien compte part de ses records', () => {
    expect(maxisDe({ squat: 100, couche: 0 })).toEqual({ 'Squat barre': 95 });
    expect(maxisDe({ squat: 100, couche: 80, max: { 'Squat barre': 110 } })).toEqual({ 'Squat barre': 110, 'Développé couché': 76 });
  });
});

describe('exercices', () => {
  it('plus de séries d’accessoires et pas de séries lourdes pour l’objectif muscle', () => {
    expect(nomme('Squat barre', 'bas', { ...moi, enParallele: ['Plus de muscle'] })).toMatchObject({ series: 4, reps: 8, reserve: 2 });
    expect(nomme('Squat barre', 'bas', { ...moi, enParallele: ['Prise de force'] })).toMatchObject({ series: 4, reps: 5, reposSec: 180 });
  });
  it('respecte le matériel de la maison, sans exercice en double', () => {
    const maison = { ...moi, lieu: 'Maison' as const };
    expect(exercicesPour('bas', { ...maison, materielMaison: ['Kettlebell'] })[0].nom).toBe('Goblet squat');
    const rien = exercicesPour('haut', maison);
    expect(rien.map((e) => e.nom)).toEqual(['Pompes', 'Rowing inversé sous table', 'Pompes piquées', 'Gainage 45 s']);
    expect(rien.every((e) => e.chargeKg === 0)).toBe(true);
  });
  it('chaque grand muscle a au moins 4 séries par semaine avec deux renfos', () => {
    const MUSCLES: Record<string, string[]> = {
      cuisses: ['Squat barre', 'Fentes marchées'], fessiers: ['Soulevé de terre roumain', 'Fentes marchées'], mollets: ['Mollets debout'],
      pectoraux: ['Développé couché'], dos: ['Rowing barre', 'Tirage vertical'],
    };
    const semaine = [...exercicesPour('complet', moi, { semaine: 4 }), ...exercicesPour('complet2', moi, { semaine: 4 })];
    for (const noms of Object.values(MUSCLES)) expect(semaine.filter((e) => noms.includes(e.nom)).reduce((a, e) => a + e.series, 0)).toBeGreaterThanOrEqual(4);
  });
  it('tient dans la durée annoncée', () => {
    for (const id of ['bas', 'haut', 'complet', 'complet2'] as const) for (const but of [[], ['Plus de muscle'], ['Prise de force']] as Profil['enParallele'][]) {
      const minutes = exercicesPour(id, { ...moi, enParallele: but }, { semaine: 6 }).reduce((a, e) => a + 2 + (e.series * (40 + e.reposSec)) / 60, 0);
      expect(minutes).toBeLessThan(SEANCES[id].dureeMin + 10);
    }
  });
});

describe('progression', () => {
  it('monte doucement, s’allège une semaine sur quatre et relâche avant la course', () => {
    expect([0, 1, 2, 3, 4, 7].map(semaineAllegee)).toEqual([false, false, false, true, false, true]);
    for (let s = 1; s < 60; s++) expect(volumeCourse(s)).toBeLessThanOrEqual(1.4);
    expect(volumeCourse(3)).toBeLessThan(volumeCourse(0));
    expect(volumeCourse(10, 5)).toBeLessThan(volumeCourse(10, 12));
    expect(volumeCourse(10, 12)).toBeLessThan(volumeCourse(10, 30));
  });
  it('la musculation s’allège la même semaine', () => {
    const [normal, leger] = [prescrire('principal', 'equilibre', 6, true), prescrire('principal', 'equilibre', 7, true)];
    expect(leger.series).toBeLessThan(normal.series);
    expect(leger.reserve).toBeGreaterThan(normal.reserve);
  });
});

describe('place des séances', () => {
  const course = (type: TypeCourse | null): Profil['course'] => (type ? { type, nom: type, km: 42, date: '2027-06-01', denivele: 1500 } : null);
  const JAMBES: IdSeance[] = ['bas', 'complet', 'complet2', 'hyrox'];
  const DURES: IdSeance[] = ['frac', 'cotes', 'long', 'longr'];
  const tous = ([null, 'Hyrox', '10 km', 'Semi', 'Marathon', 'Trail', 'Ultra-trail'] as const).flatMap((t) =>
    [1, 2, 3, 4, 5, 6, 7].flatMap((jours) => ([[], ['Plus de muscle']] as Profil['enParallele'][]).map((enParallele) => ({ course: course(t), seancesParSemaine: jours, enParallele }))));
  it('un ou deux efforts par jour, course d’abord', () => {
    for (const p of tous) {
      const plan = planSemaine(p);
      expect(plan).toHaveLength(p.seancesParSemaine);
      for (const { efforts } of plan) {
        expect([1, 2]).toContain(efforts.length);
        if (efforts.length === 2) expect(efforts.map((id) => SEANCES[id].type)).toEqual(['course', 'force']);
      }
    }
  });
  it('deux renfos par semaine dès trois jours, et jamais les jambes la veille d’une course dure (dès 4 jours : avant, il y a du repos entre deux)', () => {
    for (const p of tous) {
      const plan = planSemaine(p).map((e) => e.efforts);
      const forces = plan.flat().filter((id) => SEANCES[id].type === 'force');
      if (p.seancesParSemaine >= 3) expect(forces.length).toBeGreaterThanOrEqual(2);
      if (p.seancesParSemaine >= 4) for (let i = 1; i < plan.length; i++) if (plan[i].some((id) => DURES.includes(id))) expect(plan[i - 1].some((id) => JAMBES.includes(id))).toBe(false);
    }
  });
});
