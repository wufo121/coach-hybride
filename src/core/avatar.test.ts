import { describe, expect, it } from 'vitest';

import { AVATAR_DEPART, avatarAuHasard, CATALOGUE, lireAvatar, nomDuChoix, prochaineRecompense, ravitosPour, recompenseDuRavito, RECOMPENSES, recompensesGagnees, type Partie } from './avatar';

describe('avatar', () => {
  it('au départ, ne porte que des pièces libres', () => {
    for (const [p, choix] of Object.entries(AVATAR_DEPART)) expect(ravitosPour(p as Partie, choix)).toBe(0);
  });
  it('chaque récompense existe dans le catalogue, et elles sont rangées par nombre de ravitos', () => {
    for (const r of RECOMPENSES) expect(nomDuChoix(r.partie, r.choix)).not.toBe('');
    const seuils = RECOMPENSES.map((r) => r.ravitos);
    expect(seuils).toEqual([...seuils].sort((a, b) => a - b));
  });
  it('annonce la prochaine pièce, puis plus rien quand tout est gagné', () => {
    expect(prochaineRecompense(0)?.ravitos).toBe(1);
    expect(prochaineRecompense(6)?.ravitos).toBe(8);
    expect(prochaineRecompense(99)).toBeNull();
  });
  it('donne les pièces gagnées entre deux ravitos', () => {
    expect(recompensesGagnees(0, 0)).toEqual([]);
    expect(recompensesGagnees(0, 1).map((r) => r.choix)).toEqual(['soleil']);
    expect(recompensesGagnees(1, 3)).toHaveLength(2);
  });
  it('place les pièces à gagner sur les ravitos à venir', () => {
    expect(recompenseDuRavito(0, 4, 0, [])?.choix).toBe('soleil');
    expect(recompenseDuRavito(1, 4, 0, [])?.choix).toBe('maillot');
    expect(recompenseDuRavito(0, 4, 4, [])).toBeNull(); // déjà passé
    expect(recompenseDuRavito(0, 4, 2, [1])).toBeNull(); // case sautée : ce ravito restera éteint
    expect(recompenseDuRavito(1, 4, 2, [1])?.choix).toBe('soleil'); // la pièce attend au suivant
    expect(recompenseDuRavito(6, 4, 0, [])).toBeNull(); // 7e ravito : rien de prévu
  });
  it('relit un avatar enregistré, même abîmé ou incomplet', () => {
    expect(lireAvatar(undefined)).toEqual(AVATAR_DEPART);
    expect(lireAvatar({ peau: 'ebene', haut: 'armure', inconnu: 1 })).toEqual({ ...AVATAR_DEPART, peau: 'ebene' });
    expect(lireAvatar({ peau: 'toString' })).toEqual(AVATAR_DEPART);
  });
  it('tire au sort sans donner une pièce pas encore gagnée', () => {
    const dernier = avatarAuHasard(0, () => 0.999);
    for (const p of Object.keys(CATALOGUE) as Partie[]) expect(ravitosPour(p, dernier[p])).toBe(0);
    expect(avatarAuHasard(99, () => 0.999).accessoire).toBe('cape');
  });
});
