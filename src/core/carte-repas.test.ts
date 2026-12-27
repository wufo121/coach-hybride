import { describe, expect, it } from 'vitest';

import {
  accorderGouts, ALIMENTS, avancement, bornerKm, compatibles, COURSES_PROPOSEES, etapeDuPlan, GOUTS_PAR_DEFAUT, ingredientOk, libelleCourseVisee, listeDeCourses,
  placerObjectif, planDuJour, platsValides, prochainObjectif, remplacer, sequence, servir,
} from './index';

const JOUR = { kcal: 2800, proteinesG: 140 };

const trail = { course: { type: 'Ultra-trail' as const, nom: 'UTMB', km: 140, date: '2027-08-27' }, seancesParSemaine: 6, enParallele: [] };

describe('plan et objectifs', () => {
  it('enchaîne les séances sans jour de repos', () => {
    expect(sequence(trail)).toEqual(['cotes', 'bas', 'ef45', 'haut', 'rando', 'long']);
    expect(etapeDuPlan(trail, 0).efforts).toEqual(['cotes']);
    expect(etapeDuPlan(trail, 7).efforts).toEqual(['bas']);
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
  it('atteint les calories et les protéines du jour, quels que soient les goûts', () => {
    const regimes = [{}, { vegetarien: true }, { sans: ['lactose'] }, { sans: ['gluten'] }, { sans: ['fruits à coque', 'poisson'] }, { vegetarien: true, sans: ['gluten'] }];
    const besoins = [{ kcal: 1700, proteinesG: 110 }, { kcal: 2300, proteinesG: 140 }, { kcal: 2800, proteinesG: 140 }, { kcal: 3300, proteinesG: 190 }];
    for (const r of regimes) for (const b of besoins) for (let jour = 0; jour < 14; jour++) {
      const repas = planDuJour(b, jour % 7, Math.floor(jour / 7), { ...GOUTS_PAR_DEFAUT, ...r });
      const cas = `${JSON.stringify(r)} ${b.kcal} jour ${jour} : ${repas.map((x) => x.nom).join(' / ')}`;
      const somme = (cle: 'kcal' | 'proteines') => repas.reduce((a, x) => a + x[cle], 0);
      expect(Math.abs(somme('kcal') / b.kcal - 1), `kcal ${somme('kcal')} ${cas}`).toBeLessThan(0.1);
      expect(somme('proteines') / b.proteinesG, `protéines ${somme('proteines')} ${cas}`).toBeGreaterThan('sans' in r ? 0.9 : 0.95); // sans lactose ou gluten : un peu moins de sources
      expect(somme('proteines') / b.proteinesG, `protéines ${somme('proteines')} ${cas}`).toBeLessThan(1.1);
    }
  });
  it('ne touche pas aux autres repas quand on en change un, ni à un repas déjà mangé', () => {
    const avant = planDuJour(JOUR, 3, 0, GOUTS_PAR_DEFAUT);
    const apres = planDuJour(JOUR, 3, 0, GOUTS_PAR_DEFAUT, { '0-3-1': 1 });
    expect(apres[1].nom).not.toBe(avant[1].nom);
    expect([apres[0], apres[2], apres[3]]).toEqual([avant[0], avant[2], avant[3]]);
    // Mangé, puis l'objectif du jour et les goûts changent : il reste tel qu'il a été servi.
    const manges = { '0-3-0': avant[0] };
    expect(planDuJour({ kcal: 3400, proteinesG: 180 }, 3, 0, { ...GOUTS_PAR_DEFAUT, vegetarien: true }, { '0-3-0': 2 }, manges)[0]).toBe(avant[0]);
  });
  it('« Changer » donne toujours un autre plat, même si un plat est adoré', () => {
    const g = { ...GOUTS_PAR_DEFAUT, adore: ['Poulet', 'Saumon'] };
    for (let jour = 0; jour < 7; jour++) for (let c = 0; c < 4; c++) {
      const nom = (n: number) => planDuJour(JOUR, jour, 0, g, { [`0-${jour}-${c}`]: n })[c].nom;
      expect(nom(1)).not.toBe(nom(0));
      expect(nom(2)).not.toBe(nom(1));
    }
  });
  it('écrit la recette avec les ingrédients vraiment servis', () => {
    for (const g of [GOUTS_PAR_DEFAUT, { ...GOUTS_PAR_DEFAUT, vegetarien: true, sans: ['lactose', 'gluten', 'fruits à coque'] }]) {
      for (const plat of [0, 1, 2, 3].flatMap((c) => platsValides(c, g))) {
        const { etapes, ingredients } = servir(plat, 600, 35, g);
        const texte = etapes.join(' ').toLowerCase();
        expect(etapes.length).toBeGreaterThan(1);
        expect(texte).not.toMatch(/undefined|[{}]/);
        for (const i of ingredients) expect(texte).toContain(ALIMENTS[i.nom].le.toLowerCase());
        if (g.vegetarien) expect(texte).not.toMatch(/poulet|dinde|bœuf|saumon|thon/);
      }
    }
  });
  it('« Végétarien » retire la viande et le poisson des listes et des choix déjà faits', () => {
    const g = accorderGouts({ ...GOUTS_PAR_DEFAUT, vegetarien: true, adore: ['Poulet', 'Avocat'], aimePas: ['Thon', 'Tofu'] });
    expect(g.adore).toEqual(['Avocat']);
    expect(g.aimePas).toEqual(['Tofu']);
    expect(compatibles(['Poulet', 'Saumon', 'Œufs'], g)).toEqual(['Œufs']);
  });
  it('cède sur les goûts avant de céder sur une allergie', () => {
    const g = { ...GOUTS_PAR_DEFAUT, sans: ['gluten', 'lactose', 'fruits à coque'], aimePas: ['Œufs', 'Kiwi', 'Banane', 'Fruits rouges', 'Pomme'] };
    expect(platsValides(0, g).flatMap((x) => x.ingredients).every((i) => ingredientOk(remplacer(i.nom, g), { ...g, aimePas: [] }))).toBe(true);
  });
  it('additionne la liste de courses de la semaine', () => {
    const liste = listeDeCourses(Array(7).fill(JOUR), 0, GOUTS_PAR_DEFAUT);
    expect(liste.length).toBeGreaterThan(15);
    expect(new Set(liste.map((l) => l.nom)).size).toBe(liste.length);
  });
});

describe('objectifs de course', () => {
  it('propose toutes les courses de l\'inscription', () => {
    expect(Object.keys(COURSES_PROPOSEES)).toEqual(expect.arrayContaining(['Hyrox', '10 km', 'Semi', 'Marathon', 'Trail', 'Ultra-trail']));
  });
  it('vise un temps sur route et en Hyrox, une distance en trail', () => {
    expect(libelleCourseVisee('Hyrox', 90, 40)).toBe('Hyrox en 1 h 30');
    expect(libelleCourseVisee('Trail', 90, 40)).toBe('Trail 40 km');
    expect(bornerKm('Ultra-trail', 20)).toBe(45);
  });
});
