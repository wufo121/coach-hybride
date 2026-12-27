import { describe, expect, it } from 'vitest';

import {
  adapterSeance, apresCheckIn, apresEtape, apresSeance, avancerJours, calculerFeu, commencerPause, conseilFeuRouge, estDeRetour, lendemain, noter, nouveauSuivi,
  palierReprise, repartir, seanceHyrox, semaineEnCours, suivreDouleur, taZone, texteCharge, texteQuantite, texteReprise, type CheckIn, type Suivi,
} from './index';

const BON: CheckIn = { sommeil: 2, courbatures: 0, douleur: 0, stress: 0 };
const GENOU: CheckIn = { ...BON, douleur: 2, zoneDouleur: 'Genou' };

describe('la douleur d’un jour à l’autre', () => {
  /** Un jour : le check-in, le feu du jour, puis on passe au lendemain. */
  const vivre = (s: Suivi, c: CheckIn) => {
    const apres = apresCheckIn(s, c);
    const palier = palierReprise(apres.douleurDuJour);
    const feu = calculerFeu(c, { douleur: apres.douleurDuJour });
    return { suivi: lendemain(apres), feu, palier };
  };
  it('après un feu rouge au genou, un bon check-in ne repasse pas au vert : 3 jours de reprise', () => {
    let j = vivre(nouveauSuivi(0), GENOU);
    expect(j.feu.niveau).toBe('rouge');
    const suite = [1, 2, 3, 4].map(() => { j = vivre(j.suivi, BON); return [j.feu.niveau, j.palier]; });
    expect(suite).toEqual([['orange', 1], ['orange', 2], ['orange', 2], ['vert', null]]);
    expect(j.suivi.douleur).toBeNull();
  });
  it('dit pourquoi le feu reste orange', () => {
    const j = vivre(vivre(nouveauSuivi(0), GENOU).suivi, BON);
    expect(j.feu.raison).toBe('Reprise après une douleur au genou');
  });
  it('ni Hyrox, ni sortie longue, ni fractionné pendant la reprise', () => {
    expect(adapterSeance('hyrox', 'orange', 1)?.id).toBe('leger');
    expect(adapterSeance('ef45', 'orange', 1)?.id).toBe('recov');
    expect(adapterSeance('longr', 'orange', 2)?.id).toBe('easy');
    expect(adapterSeance('frac', 'orange', 2)?.id).toBe('easy');
    expect(adapterSeance('ef45', 'orange', 2)?.id).toBe('ef45');
  });
  it('si la douleur ou une gêne revient, on repart du début de la reprise', () => {
    const avant = { zone: 'Genou', niveau: 2 as const, jours: 3, sansDouleur: 2 };
    expect(suivreDouleur(avant, { douleur: 1, zoneDouleur: 'Genou' })).toEqual({ ...avant, sansDouleur: 0 });
    expect(palierReprise({ ...avant, sansDouleur: 0 })).toBe(1);
  });
  it('une simple gêne passée s’oublie, une douleur sans nouvelles non', () => {
    expect(suivreDouleur({ zone: 'Dos', niveau: 1, jours: 1, sansDouleur: 0 }, BON)).toBeNull();
    const s = avancerJours(apresCheckIn(nouveauSuivi(0), GENOU), 3); // 3 jours sans ouvrir l'app
    expect(s.douleur).toMatchObject({ zone: 'Genou', jours: 3, sansDouleur: 0 });
  });
  it('refaire le check-in le même jour ne compte pas double', () => {
    const matin = { ...nouveauSuivi(2), douleur: { zone: 'Genou', niveau: 2 as const, jours: 1, sansDouleur: 0 } };
    const deux = apresCheckIn(apresCheckIn(matin, BON), BON);
    expect(deux.douleurDuJour?.sansDouleur).toBe(1);
  });
  it('conseille un avis médical quand ça dure', () => {
    expect(conseilFeuRouge(2, 3).texte).toContain('depuis 3 jours');
    expect(conseilFeuRouge(2, 0).texte).toContain('Si elle dure');
  });
  it('parle français', () => {
    expect(['Genou', 'Dos', 'Épaule', 'Cheville', 'Hanche', 'Mollet', undefined].map(taZone)).toEqual(['ton genou', 'ton dos', 'ton épaule', 'ta cheville', 'ta hanche', 'ton mollet', 'ta douleur']);
    expect(texteReprise({ zone: 'Cheville', niveau: 2, jours: 2, sansDouleur: 2 })).toBe('Ta cheville va mieux : séance facile, à 70 %. Arrête si la douleur revient. Encore 1 check-in sans douleur, puis le plan normal.');
  });
});

describe('retour après une absence', () => {
  const venu = apresCheckIn(nouveauSuivi(0), BON);
  it('à partir de 3 jours sans venir, et reprise en douceur au check-in', () => {
    expect(estDeRetour(avancerJours(venu, 3))).toBe(false); // 2 jours manqués
    const s = avancerJours(venu, 4);
    expect(s.absence).toBe(3);
    expect(estDeRetour(s)).toBe(true);
    expect(apresCheckIn(s, BON)).toMatchObject({ absence: 0, reprise: 3 });
    expect(apresCheckIn(avancerJours(venu, 9), BON).reprise).toBe(7);
  });
  it('ni pour un nouveau, ni pendant une pause', () => {
    expect(estDeRetour(avancerJours(nouveauSuivi(0), 6))).toBe(false);
    expect(avancerJours(commencerPause(venu, 7), 6).absence).toBe(0);
  });
});

describe('vue semaine', () => {
  const profil = { course: { type: 'Hyrox' as const, nom: 'Hyrox', km: 0, date: '2027-04-01' }, seancesParSemaine: 4, enParallele: [] };
  it('étale les séances, une par jour au plus', () => {
    expect(repartir(4, 0)).toEqual([0, 1, 3, 5]);
    expect(repartir(3, 4)).toEqual([4, 5, 6]);
    expect(repartir(3, 5)).toEqual([5, 6, null]);
    expect(repartir(0, 2)).toEqual([]);
  });
  it('montre le fait, puis le reste à partir de demain si on s’est entraîné aujourd’hui', () => {
    const s = noter(apresEtape(apresSeance(nouveauSuivi(1), 150)), 'ef45', 'faite');
    const v = semaineEnCours(profil, 1, s, true);
    expect(v).toMatchObject({ total: 4, faites: 1, passees: [{ id: 'ef45', jour: 1, etat: 'faite' }] });
    expect(v.aVenir).toEqual([{ id: 'frac', jour: 2 }, { id: 'complet', jour: 3 }, { id: 'hyrox', jour: 5 }]);
  });
  it('le lundi, le journal repart à vide', () => expect(lendemain(noter(nouveauSuivi(6), 'ef45', 'faite')).journal).toEqual([]));
  it('la découverte n’entame pas la semaine', () => expect(apresSeance(nouveauSuivi(0), 30, false)).toMatchObject({ seancesSemaine: 0, pointsSemaine: 30 }));
});

describe('séance Hyrox', () => {
  const salle = { lieu: 'Salle complète' as const, materielMaison: [], sexe: 'Homme' as const };
  const ateliers = (p: ReturnType<typeof seanceHyrox>) => p.filter((x) => x.type === 'atelier');
  it('8 tours course + atelier, dans l’ordre officiel', () => {
    const pas = seanceHyrox(salle);
    expect(pas).toHaveLength(18);
    expect(ateliers(pas).map((p) => p.nom)).toEqual(['SkiErg', 'Traîneau poussé', 'Traîneau tiré', 'Burpees sautés en longueur', 'Rameur', 'Marche du fermier', 'Fentes avec sac de sable', 'Lancers de balle au mur']);
    expect(pas.every((p) => p.consigne.length > 20)).toBe(true);
  });
  it('des charges plus légères que le jour J, selon la catégorie', () => {
    for (const sexe of ['Homme', 'Femme'] as const) for (const p of ateliers(seanceHyrox({ ...salle, sexe }))) {
      if (p.chargeKg) expect(p.chargeKg).toBeLessThanOrEqual(p.chargeCourseKg!);
    }
    const [, pousse, , , , fermier] = ateliers(seanceHyrox({ ...salle, sexe: 'Femme' }));
    expect(pousse).toMatchObject({ chargeKg: 75, chargeCourseKg: 102 });
    expect(texteCharge(fermier)).toBe('2 × 12 kg');
  });
  it('à la maison sans matériel, tout se fait au poids du corps', () => {
    expect(ateliers(seanceHyrox({ ...salle, lieu: 'Maison' })).every((p) => !p.chargeKg)).toBe(true);
  });
  it('plus courte en version courte et en reprise', () => {
    expect(ateliers(seanceHyrox(salle, 'courte'))).toHaveLength(4);
    expect(ateliers(seanceHyrox(salle, 'reprise'))).toHaveLength(6);
  });
  it('affiche les quantités', () => expect([{ metres: 400 }, { reps: 50 }, { sec: 40 }, { sec: 600 }].map(texteQuantite)).toEqual(['400 m', '50 répétitions', '40 s', '10 min']));
});
