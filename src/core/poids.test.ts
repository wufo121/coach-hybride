import { describe, expect, it } from 'vitest';

import { alertePoidsCible, avecCibleSure, besoinsDuJour, limitesPoidsCible, poidsCibleSur } from './index';

const adulte = { age: 30, tailleCm: 175, poidsKg: 70 };

describe('poids cible', () => {
  it('refuse 35 kg pour 1,75 m et oriente vers un professionnel', () => {
    expect(alertePoidsCible(adulte, 35)).toMatch(/moins de 57 kg.*médecin/);
    expect(poidsCibleSur(adulte, 35)).toBe(57);
  });
  it('accepte une cible raisonnable', () => {
    expect(alertePoidsCible(adulte, 65)).toBeNull();
    expect(alertePoidsCible(adulte, 78)).toBeNull();
  });
  it('refuse une prise de poids extrême', () => expect(alertePoidsCible(adulte, 150)).toMatch(/plus de 107 kg/));
  it('ne propose jamais de maigrir à quelqu\'un de déjà maigre, mais accepte son poids', () => {
    const maigre = { ...adulte, poidsKg: 52 };
    expect(limitesPoidsCible(maigre)[0]).toBe(52);
    expect(alertePoidsCible(maigre, 50)).toMatch(/déjà bas/);
    expect(alertePoidsCible(maigre, 52)).toBeNull();
  });
  it('ne propose pas de maigrir avant 18 ans', () => {
    expect(alertePoidsCible({ ...adulte, age: 16 }, 65)).toMatch(/18 ans/);
    expect(alertePoidsCible({ ...adulte, age: 16 }, 72)).toBeNull();
  });
  it('suit un changement de taille', () => {
    expect(avecCibleSure({ ...adulte, tailleCm: 190, poidsCibleKg: 58 }).poidsCibleKg).toBe(67);
  });
  it('ne réduit pas les repas quand maigrir serait dangereux', () => {
    const p = { ...adulte, poidsKg: 52, sexe: 'Femme' as const, poidsCibleKg: 52 };
    expect(besoinsDuJour({ ...p, enParallele: ['Perte de gras'] }, null).kcal).toBe(besoinsDuJour({ ...p, enParallele: [] }, null).kcal);
  });
});
