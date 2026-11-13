import type { CheckIn, Feu } from './types';

// Le feu du jour : des règles simples et lisibles, sans IA.
// Chaque facteur ajoute des points. 2 points ou plus : orange. 5 ou plus, ou une douleur nette : rouge.
// Ces seuils sont provisoires : ils doivent être validés par un coach diplômé.

type Options = {
  /** Ratio de charge aiguë / chronique (voir effort.ts). */
  ratio?: number;
  /** Durée de sommeil mesurée par la montre, en heures, si elle est connectée. */
  sommeilMontreH?: number;
};

const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const dureeLisible = (heures: number) => {
  const h = Math.floor(heures);
  const m = Math.round((heures - h) * 60);
  return `${h} h ${String(m).padStart(2, '0')}`;
};

export function calculerFeu(c: CheckIn, options: Options = {}): Feu {
  let score = 0;
  let cle = '';
  const raisons: string[] = [];
  const ajouter = (points: number, raison: string, debutPhrase: string) => {
    score += points;
    raisons.push(raison);
    if (!cle) cle = debutPhrase;
  };

  // La douleur passe en premier : elle doit toujours apparaître dans la raison affichée.
  const zone = c.zoneDouleur ? ` ${c.zoneDouleur.toLowerCase()}` : '';
  if (c.douleur === 1) ajouter(1, `gêne${zone}`, 'Gêne signalée');
  else if (c.douleur === 2) ajouter(3, `douleur${zone}`, 'Douleur signalée');

  const sommeil = options.sommeilMontreH !== undefined
    ? `${dureeLisible(options.sommeilMontreH)} de sommeil`
    : null;
  if (c.sommeil === 0) ajouter(2, sommeil ?? 'mauvaise nuit', 'Nuit trop courte');
  else if (c.sommeil === 1) ajouter(1, sommeil ?? 'sommeil moyen', 'Nuit trop courte');

  if (c.stress === 2) ajouter(2, 'stress élevé', 'Grosse journée');
  else if (c.stress === 1) ajouter(1, 'stress moyen', 'Journée chargée');

  if (c.courbatures === 2) ajouter(1, 'courbatures marquées', 'Jambes lourdes');
  else if (c.courbatures === 3) ajouter(2, 'fortes courbatures', 'Jambes lourdes');

  const ratio = options.ratio ?? 1;
  if (ratio > 1.5) ajouter(2, 'charge en forte hausse', 'Charge en forte hausse');
  else if (ratio > 1.3) ajouter(1, 'charge en hausse', 'Charge en hausse');

  const niveau = c.douleur === 2 || score >= 5 ? 'rouge' : score >= 2 ? 'orange' : 'vert';
  return {
    niveau,
    score,
    cle: cle || 'Tout est bon',
    raison: raisons.length ? majuscule(raisons.slice(0, 2).join(' + ')) : 'Bien dormi, rien à signaler',
  };
}
