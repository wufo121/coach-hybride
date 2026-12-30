import { describe, expect, it } from 'vitest';

import { crcFit, encoderFit, entrainementPour, lignesMontre, nomFichierFit, type Profil, type ProfilForce } from './index';

const profil: ProfilForce & Pick<Profil, 'course'> = { lieu: 'Salle complète', materielMaison: [], enParallele: [], sexe: 'Homme', age: 30, poidsKg: 75, course: null };

describe('séance pour la montre', () => {
  it('structure le fractionné : échauffement, 5 × (1 000 m + récup), retour au calme', () => {
    const e = entrainementPour('frac', profil);
    expect(lignesMontre(e)).toEqual([
      'Échauffement · 15 min · zone 2',
      '5 × ( 1 000 m vite · 1 000 m · zone 4  /  Récup trot · 2 min · zone 1 )',
      'Retour au calme · 10 min · zone 1',
    ]);
  });
  it('version courte : moins de répétitions', () => {
    const e = entrainementPour('frac', profil, 'courte');
    expect(lignesMontre(e)[1].startsWith('2 ×')).toBe(true);
  });
  it('renfo : séries × (répétitions + repos)', () => {
    const e = entrainementPour('bas', profil, 'normal', { semaine: 5, maxis: { 'Squat barre': 120 } });
    expect(e.sport).toBe('force');
    expect(lignesMontre(e)[0]).toBe('4 × ( Squat barre 102,5 kg · 5 reps  /  Repos · 3 min )');
  });
  it('la montre reçoit la même taille de séance que l’app', () => {
    expect(lignesMontre(entrainementPour('ef45', profil, 'normal', { semaine: 3 }))).toEqual(['Endurance fondamentale · 35 min · zone 2']);
  });
  it('footing continu en zone 2', () => {
    expect(lignesMontre(entrainementPour('ef45', profil))).toEqual(['Endurance fondamentale · 45 min · zone 2']);
  });
});

describe('fichier .FIT', () => {
  const f = encoderFit(entrainementPour('frac', profil), new Date('2026-11-13T10:00:00Z'));
  it('a un en-tête FIT valide', () => {
    expect(f[0]).toBe(14);
    expect(String.fromCharCode(...f.subarray(8, 12))).toBe('.FIT');
    expect(new DataView(f.buffer).getUint32(4, true)).toBe(f.length - 16);
  });
  it('a des CRC justes (le CRC d’un bloc suivi de son CRC vaut 0)', () => {
    expect(crcFit(f.subarray(0, 14))).toBe(0);
    expect(crcFit(f)).toBe(0);
  });
  it('donne un nom de fichier propre', () => {
    expect(nomFichierFit(entrainementPour('frac', profil))).toBe('coach-hybride-fractionne-5-1-000-m.fit');
  });
});
