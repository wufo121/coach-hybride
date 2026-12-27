import { useEffect, useRef, useState } from 'react';
import { Vibration } from 'react-native';

// Les chronos de la séance. On compare des heures, on ne compte pas les « tics » :
// le temps reste juste même si le téléphone s'est verrouillé.

export const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, Math.round(s)) % 60).padStart(2, '0')}`;

/** L'heure, mise à jour 4 fois par seconde tant que `actif` est vrai. */
export function useMaintenant(actif: boolean): number {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => {
    if (!actif) return;
    setT(Date.now());
    const id = setInterval(() => setT(Date.now()), 250);
    return () => clearInterval(id);
  }, [actif]);
  return t;
}

export type Decompte = { reste: number; total: number; actif: boolean; demarre: boolean; lancer: () => void; pause: () => void; ajouter: (sec: number) => void };

/** Un compte à rebours. À zéro, le téléphone vibre et `onFin` est appelé une fois. Pour repartir de zéro, changer la `key` du composant. */
export function useDecompte(secondes: number, onFin: () => void, auto = false): Decompte {
  const [total, setTotal] = useState(secondes);
  // En marche : l'heure de fin. En pause : ce qu'il reste.
  const [etat, setEtat] = useState<{ fin: number } | { reste: number }>(() => (auto ? { fin: Date.now() + secondes * 1000 } : { reste: secondes }));
  const actif = 'fin' in etat;
  const maintenant = useMaintenant(actif);
  const reste = 'fin' in etat ? Math.max(0, Math.min(total, Math.ceil((etat.fin - maintenant) / 1000))) : etat.reste;
  const fini = useRef(false);
  useEffect(() => {
    if (!actif || reste > 0 || fini.current) return;
    fini.current = true;
    Vibration.vibrate(400);
    onFin();
  }, [actif, reste, onFin]);
  return {
    reste, total, actif, demarre: actif || reste < total,
    lancer: () => setEtat({ fin: Date.now() + reste * 1000 }),
    pause: () => setEtat({ reste }),
    ajouter(sec) {
      const r = Math.max(1, reste + sec);
      setTotal(Math.max(total, r));
      setEtat(actif ? { fin: Date.now() + r * 1000 } : { reste: r });
    },
  };
}
