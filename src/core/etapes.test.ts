import { describe, expect, it } from 'vitest';

import { blocage, effortsRestants, etapeDuPlan, nomEtape, peutSauter, planSemaine, SEANCES, type Profil } from './index';

const semi = (jours: number, enParallele: Profil['enParallele'] = []) => ({
  course: { type: 'Semi' as const, nom: 'Semi', km: 21, date: '2027-04-01' }, seancesParSemaine: jours, enParallele,
});
const types = (p: ReturnType<typeof planSemaine>) => p.flatMap((e) => e.efforts.map((id) => SEANCES[id].type));

describe('plan de la semaine (course + renfo)', () => {
  it('4 séances choisies, c’est 4 séances : une par étape, quel que soit l’objectif', () => {
    for (const type of ['Hyrox', '10 km', 'Trail', null] as const) for (const n of [1, 2, 3, 4, 5, 6, 7]) for (const enParallele of [[], ['Plus de muscle']] as Profil['enParallele'][]) {
      const plan = planSemaine({ course: type && { type, nom: type, km: 10, date: '2027-04-01' }, seancesParSemaine: n, enParallele });
      expect(plan).toHaveLength(n);
      expect(plan.every((e) => e.efforts.length === 1)).toBe(true);
    }
  });
  it('partage entre course et renfo, la sortie longue en dernier', () => {
    const plan = planSemaine(semi(4));
    expect(types(plan).filter((t) => t === 'force')).toHaveLength(2);
    expect(plan[plan.length - 1].efforts).toEqual(['longr']);
    expect(plan[0].efforts).toEqual(['ef45']); // on commence par une facile
  });
  it('ajoute un renfo si on vise du muscle ou de la force', () => {
    expect(types(planSemaine(semi(5, ['Prise de force']))).filter((t) => t === 'force')).toHaveLength(3);
  });
  it('de l’endurance facile pour compléter une grosse semaine', () => {
    expect(planSemaine(semi(7)).flatMap((e) => e.efforts)).toContain('easy');
  });
  it('Hyrox : la séance d’ateliers dès 2 séances, loin du fractionné', () => {
    const plan = planSemaine({ ...semi(4), course: { type: 'Hyrox', nom: 'Hyrox', km: 0, date: '2027-04-01' } }).map((e) => e.efforts[0]);
    expect(plan).toEqual(['ef45', 'frac', 'complet', 'hyrox']);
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
  it('une seule par jour pendant une reprise après douleur', () => {
    expect(blocage({ ...r, effortsDuJour: 1, uneParJour: true })).toContain('reprise');
    expect(blocage({ ...r, uneParJour: true })).toBeNull();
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
