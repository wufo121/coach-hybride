import { LUMIERES } from '@/constants/couleurs';

import { BANDES_PAR_TOUR, BORNES_PAR_BANDE } from './geometrie';

// La lumière de la route : plein jour au premier tour de la fresque, puis couchant, nuit et aube. Elle change en douceur.

const TOUR = BANDES_PAR_TOUR * BORNES_PAR_BANDE;
const FONDU = 70; // bornes avant et après la frontière entre deux tours

const composantes = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** La teinte posée sur le décor à une borne : couleur et force (0 : rien). */
export function lumiereA(borne: number): { teinte: string; force: number } {
  const b = Math.max(0, borne);
  const frontiere = Math.round(b / TOUR) * TOUR;
  const k = Math.max(0, Math.min(1, 0.5 + (b - frontiere) / (2 * FONDU)));
  const du = (tour: number) => LUMIERES[((tour % LUMIERES.length) + LUMIERES.length) % LUMIERES.length];
  const apres = du(frontiere / TOUR);
  const avant = frontiere === 0 ? apres : du(frontiere / TOUR - 1);
  const force = (avant?.force ?? 0) * (1 - k) + (apres?.force ?? 0) * k;
  const [a, c] = [composantes((avant ?? apres ?? { teinte: '#000000' }).teinte), composantes((apres ?? avant ?? { teinte: '#000000' }).teinte)];
  return { teinte: `rgb(${a.map((x, i) => Math.round(x * (1 - k) + c[i] * k)).join(',')})`, force };
}
