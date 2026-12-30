import { describe, expect, it } from 'vitest';

import {
  avancement, etapeDuPlan, GOUTS_PAR_DEFAUT, listeDeCourses, nomPlat, placerObjectif, planDuJour,
  platsValides, prochainObjectif, remplacer, sequence,
} from './index';

const trail = { course: { type: 'Ultra-trail' as const, nom: 'UTMB', km: 140, date: '2027-08-27' }, seancesParSemaine: 6, enParallele: [] };

describe('plan et objectifs', () => {
  it('enchaîne les séances sans jour de repos', () => {
    expect(sequence(trail)).toEqual(['cotes', 'complet', 'rando', 'complet2', 'ef45', 'long']);
    expect(etapeDuPlan(trail, 0).efforts).toEqual(['cotes']);
    expect(etapeDuPlan(trail, 7).efforts).toEqual(['complet']);
  });
  it('place un objectif selon son délai, à partir de là où on est', () => {
    const o = placerObjectif('10 km en 40 min', 28, 150, 'a');
    expect(o).toMatchObject({ borneDepart: 150, borneCible: 550 });
    expect(avancement(o, 350)).toBeCloseTo(0.5);
    expect(prochainObjectif([o, placerObjectif('Squat à 120 kg', 14, 150, 'b')], 150)?.id).toBe('b');
    expect(prochainObjectif([o], 550)).toBeNull(); // atteint : au suivant
  });
});

describe('repas', () => {
  it('remplace la viande pour un végétarien', () => {
    const g = { ...GOUTS_PAR_DEFAUT, vegetarien: true };
    expect(remplacer('Poulet', g)).toBe('Tofu');
    expect(platsValides(1, g).every((x) => x.ingredients.every((i) => !['Poulet', 'Thon', 'Saumon'].includes(remplacer(i.nom, g))))).toBe(true);
  });
  it("écarte ce que l'utilisateur n'aime pas", () => {
    const g = { ...GOUTS_PAR_DEFAUT, aimePas: ['Brocolis', 'Œufs'] };
    expect(remplacer('Brocolis', g)).toBe('Haricots verts');
    expect(platsValides(0, g).some((x) => x.etiquette === 'Omelette')).toBe(false);
  });
  it('ajuste les portions aux calories du jour', () => {
    const { plats, facteur } = planDuJour(2800, 3, 0, GOUTS_PAR_DEFAUT);
    expect(plats).toHaveLength(4);
    expect(plats.reduce((a, x) => a + x.kcal * facteur, 0)).toBeCloseTo(2800);
    expect(nomPlat(plats[1], GOUTS_PAR_DEFAUT)).toBeTruthy();
  });
  it('propose un autre plat sur demande et une autre semaine', () => {
    const a = planDuJour(2800, 3, 0, GOUTS_PAR_DEFAUT).plats[1];
    const b = planDuJour(2800, 3, 0, GOUTS_PAR_DEFAUT, { '0-3-1': 1 }).plats[1];
    expect(b).not.toBe(a);
  });
  it('additionne la liste de courses de la semaine', () => {
    const liste = listeDeCourses(Array(7).fill(2800), 0, GOUTS_PAR_DEFAUT);
    expect(liste.length).toBeGreaterThan(15);
    expect(new Set(liste.map((l) => `${l.nom}|${l.unite}`)).size).toBe(liste.length);
  });
});
