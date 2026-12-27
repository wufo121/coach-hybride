import { describe, expect, it } from 'vitest';

import { AVATARS_EXPRESS, ecransInscription, lireReponses, manque, premierIncomplet, ravitosPour, REPONSES_VIDES, versProfil, type Partie, type Reponses } from './index';

const completes: Reponses = {
  ...REPONSES_VIDES, course: 'Trail', km: 30, semaines: 12, niveau: 'Occasionnel', volumeKm: 17, muscu: 'Un peu', seances: 3, lieu: 'Maison', materiel: ['Haltères'],
  consentement: true, prenom: ' Léa ', sexe: 'Femme', age: 31, tailleCm: 165, poidsKg: 60, butPoids: 'garder',
};

describe('le parcours', () => {
  it('commence par l\'objectif et demande l\'accord avant toute donnée de santé', () => {
    const e = ecransInscription(REPONSES_VIDES);
    expect(e[0]).toBe('objectif');
    expect(e.indexOf('sante')).toBeLessThan(e.indexOf('corps'));
    expect(e.at(-1)).toBe('avatar');
  });
  it('saute les questions inutiles', () => {
    const e = ecransInscription({ ...REPONSES_VIDES, course: 'aucune', niveau: 'Débutant', lieu: 'Salle complète' });
    expect(e).not.toContain('date');
    expect(e).not.toContain('reperes');
    expect(e).not.toContain('materiel');
  });
  it('ne remplit rien d\'avance', () => expect(premierIncomplet(REPONSES_VIDES)).toBe('objectif'));
  it('dit ce qui manque', () => {
    expect(manque('corps', { ...completes, prenom: '  ' })).toMatch(/prénom/);
    expect(manque('corps', { ...completes, age: 7 })).toMatch(/14 et 90/);
    expect(manque('sante', { ...completes, consentement: false })).toMatch(/Coche/);
    expect(manque('reperes', { ...completes, chronoKm: 10, chronoMin: null })).toMatch(/chrono/);
    expect(manque('reperes', { ...completes, chronoKm: 10, chronoMin: 5 })).toMatch(/minutes/);
    expect(manque('poids', { ...completes, butPoids: 'changer', poidsCibleKg: 35 })).toMatch(/médecin/);
  });
});

describe('le profil créé', () => {
  it('reprend les réponses', () => {
    expect(versProfil(completes, new Date(2026, 11, 27))).toMatchObject({
      prenom: 'Léa', course: { type: 'Trail', nom: 'Trail', km: 30, date: '2027-03-21' }, poidsCibleKg: 60, seancesParSemaine: 3, materielMaison: ['Haltères'],
      niveau: { course: 'Occasionnel', volumeKm: 17, chrono: null, muscu: 'Un peu' },
    });
  });
  it('n\'existe pas sans accord ou avec une cible dangereuse', () => {
    expect(versProfil({ ...completes, consentement: false })).toBeNull();
    expect(versProfil({ ...completes, butPoids: 'changer', poidsCibleKg: 40 })).toBeNull();
  });
  it('oublie le matériel et le chrono devenus inutiles', () => {
    const p = versProfil({ ...completes, lieu: 'Salle complète', niveau: 'Débutant', chronoKm: 10, chronoMin: 45 })!;
    expect(p.materielMaison).toEqual([]);
    expect(p.niveau).toMatchObject({ volumeKm: 5, chrono: null });
  });
});

it('relit des réponses gardées, et oublie celles qui ont changé de forme', () => {
  expect(lireReponses(JSON.parse(JSON.stringify(completes)))).toEqual(completes);
  expect(lireReponses({ ...completes, age: 'trente', zones: 'Genou' })).toMatchObject({ age: null, zones: [], poidsKg: 60 });
  expect(lireReponses(null)).toEqual(REPONSES_VIDES);
});

it('les avatars tout prêts n\'ont aucune pièce à gagner', () => {
  for (const a of AVATARS_EXPRESS) for (const [partie, choix] of Object.entries(a)) expect(ravitosPour(partie as Partie, choix)).toBe(0);
});
