import { useMemo } from 'react';

import { ratioDuSuivi } from '@/core';
import { useApp } from '@/state/store';

/** Les chiffres de progression. En dev, tant qu'il n'y a aucune séance : 8 semaines de fausses données (rien n'est enregistré). */
export function useProgres() {
  const app = useApp();
  const { etat } = app;
  const vide = app.modeDev && etat.historique.length === 0 && etat.points === 0;
  const demo = useMemo(() => (vide ? app.progresDemo() : null), [vide, etat.profil]);
  return demo
    ? { ...demo, ratio: ratioDuSuivi(demo.suivi), casesSautees: [] as number[], demo: true }
    : { suivi: etat.suivi, historique: etat.historique, records: etat.records, points: etat.points, caseActuelle: etat.caseActuelle, ratio: app.ratio, casesSautees: etat.casesSautees, demo: false };
}
