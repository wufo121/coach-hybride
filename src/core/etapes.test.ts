import { describe, expect, it } from 'vitest';

import { blocage, effortsRestants, etapeDuPlan, nomEtape, peutSauter, planSemaine, SEANCES, type Profil } from './index';

const semi = (jours: number, enParallele: Profil['enParallele'] = []) => ({
  course: { type: 'Semi' as const, nom: 'Semi', km: 21, date: '2027-04-01' }, seancesParSemaine: jours, enParallele,
});
const types = (p: ReturnType<typeof planSemaine>) => p.flatMap((e) => e.efforts.map((id) => SEANCES[id].type));

describe('plan de la semaine (course + renfo)', () => {
  it('mélange course et renfo, avec des jours doubles quand il y a plus d’efforts que de jours', () => {
    const plan = planSemaine(semi(4));
    expect(plan).toHaveLength(4);
    expect(types(plan).filter((t) => t === 'force')).toHaveLength(2);
    expect(plan.filter((e) => e.efforts.length === 2)).toHaveLength(2);
    // Un double = une course facile + un renfo, jamais avec la sortie longue ni le fractionné.
    for (const e of plan.filter((x) => x.efforts.length === 2)) {
      expect(SEANCES[e.efforts[0]].type).toBe('course');
      expect(['ef45', 'tempo', 'easy']).toContain(e.efforts[0]);
      expect(SEANCES[e.efforts[1]].type).toBe('force');
    }
    expect(plan[plan.length - 1].efforts).toEqual(['longr']);
  });
  it('ajoute un renfo si on vise du muscle ou de la force', () => {
    expect(types(planSemaine(semi(5, ['Prise de force']))).filter((t) => t === 'force')).toHaveLength(3);
  });
  it('pas de double avec assez de jours, et de l’endurance facile pour compléter', () => {
    const plan = planSemaine(semi(7));
    expect(plan.every((e) => e.efforts.length === 1)).toBe(true);
    expect(plan.flatMap((e) => e.efforts)).toContain('easy');
  });
  it('un seul jour : un jour double', () => {
    expect(planSemaine(semi(1))).toEqual([{ efforts: ['ef45', 'bas'] }]);
  });
  it('jamais deux séances dures de suite', () => {
    const plan = planSemaine(semi(6)).map((e) => e.efforts[0]);
    for (let i = 1; i < plan.length; i++) expect(['frac', 'cotes'].includes(plan[i]) && ['frac', 'cotes'].includes(plan[i - 1])).toBe(false);
  });
  it('répète la semaine et nomme les jours doubles', () => {
    expect(etapeDuPlan(semi(4), 4)).toEqual(etapeDuPlan(semi(4), 0));
    expect(nomEtape({ efforts: ['ef45', 'bas'] })).toBe('Endurance fondamentale + Force bas du corps');
  });
  it('compte les efforts restants d’une étape', () => {
    expect(effortsRestants({ efforts: ['ef45', 'bas'] }, [])).toEqual(['ef45', 'bas']);
    expect(effortsRestants({ efforts: ['ef45', 'bas'] }, ['bas'])).toEqual(['ef45']);
    expect(effortsRestants({ efforts: ['ef45', 'bas'] }, ['bas', 'ef45'])).toEqual([]);
  });
});

describe('rythme : pas plus que la semaine prévue', () => {
  const r = { effortsParSemaine: 4, effortsSemaine: 2, effortsDuJour: 0 };
  it('on fait ses séances quand on veut dans la semaine', () => {
    expect(blocage(r)).toBeNull();
    expect(blocage({ ...r, effortsDuJour: 1 })).toBeNull();
  });
  it('2 efforts par jour au plus', () => {
    expect(blocage({ ...r, effortsDuJour: 2 })).toContain('La suite demain');
  });
  it('une fois la semaine bouclée, la route repart lundi', () => {
    expect(blocage({ ...r, effortsSemaine: 4 })).toContain('repart lundi');
    expect(blocage({ ...r, effortsSemaine: 4, effortsDuJour: 2 })).toContain('repart lundi');
  });
  it('sauter reste possible après 2 efforts, pas quand la semaine est bouclée', () => {
    expect(peutSauter({ ...r, effortsDuJour: 2 })).toBe(true);
    expect(peutSauter({ ...r, effortsSemaine: 4 })).toBe(false);
  });
});
