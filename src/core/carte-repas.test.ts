import { describe, expect, it } from 'vitest';

import {
  avancement, casesPour, GOUTS_PAR_DEFAUT, listeDeCourses, nomPlat, nomZone, placerObjectif, planDuJour,
  platsValides, prochainObjectif, remplacer, seanceDeLaCase, sequence, zoneDeLaCase,
} from './index';

const trail = { course: { type: 'Ultra-trail' as const, nom: 'UTMB', km: 140, date: '2027-08-27' }, seancesParSemaine: 6, enParallele: [] };

describe('carte', () => {
  it('enchaîne les séances sans jour de repos', () => {
    expect(sequence(trail)).toEqual(['cotes', 'bas', 'ef45', 'haut', 'rando', 'long']);
    expect(seanceDeLaCase(trail, 0).id).toBe('cotes');
    expect(seanceDeLaCase(trail, 7).id).toBe('bas');
  });
  it('est infinie : les zones se suivent sans fin', () => {
    expect(zoneDeLaCase(4)).toBe(0);
    expect(zoneDeLaCase(5)).toBe(1);
    expect(nomZone(1)).toBe('La forêt');
    expect(nomZone(13)).toBe('La forêt 2');
  });
  it("place un objectif selon le rythme d'entraînement", () => {
    expect(casesPour(28, 6)).toBe(24);
    expect(casesPour(28, 3)).toBe(12);
    const o = placerObjectif('10 km en 40 min', 28, 10, 6, 'a');
    expect(o.caseCible).toBe(34);
    expect(avancement(o, 22)).toBeCloseTo(0.5);
    expect(prochainObjectif([o, placerObjectif('Squat à 120 kg', 14, 10, 6, 'b')], 10)?.id).toBe('b');
    expect(prochainObjectif([o], 40)).toBeNull();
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
