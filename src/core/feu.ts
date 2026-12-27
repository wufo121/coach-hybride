import { laZone, palierReprise, type SuiviDouleur } from './douleur';
import type { CheckIn, Feu } from './types';

// Le feu du jour : des règles simples et lisibles, sans IA.
// Chaque facteur ajoute des points. 2 points ou plus : orange. 5 ou plus, ou une douleur nette : rouge.
// Ces seuils sont provisoires : ils doivent être validés par un coach diplômé.

type Options = {
  /** Ratio de charge aiguë / chronique (voir effort.ts). */
  ratio?: number;
  /** Durée de sommeil mesurée par la montre, en heures, si elle est connectée. */
  sommeilMontreH?: number;
  /** Le suivi d'une douleur récente, réponse du jour comprise (voir douleur.ts). */
  douleur?: SuiviDouleur | null;
};

const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const dureeLisible = (heures: number) => {
  const h = Math.floor(heures);
  const m = Math.round((heures - h) * 60);
  return `${h} h ${String(m).padStart(2, '0')}`;
};

export function calculerFeu(c: CheckIn, options: Options = {}): Feu {
  let score = 0;
  const raisons: string[] = [];
  const ajouter = (points: number, raison: string) => {
    score += points;
    raisons.push(raison);
  };

  // La douleur passe en premier : elle doit toujours apparaître dans la raison affichée.
  const zone = c.zoneDouleur ? ` ${c.zoneDouleur.toLowerCase()}` : '';
  if (c.douleur === 1) ajouter(1, `gêne${zone}`);
  else if (c.douleur === 2) ajouter(3, `douleur${zone}`);
  // Après une vraie douleur, une bonne nuit ne suffit pas : le feu reste orange le temps de la reprise.
  const reprise = palierReprise(options.douleur ?? null) !== null;
  if (reprise && c.douleur === 0) raisons.push(`reprise après ${laZone(options.douleur?.zone)}`);

  const sommeil = options.sommeilMontreH !== undefined
    ? `${dureeLisible(options.sommeilMontreH)} de sommeil`
    : null;
  if (c.sommeil === 0) ajouter(2, sommeil ?? 'mauvaise nuit');
  else if (c.sommeil === 1) ajouter(1, sommeil ?? 'sommeil moyen');

  if (c.stress === 2) ajouter(2, 'stress élevé');
  else if (c.stress === 1) ajouter(1, 'stress moyen');

  if (c.courbatures === 2) ajouter(1, 'courbatures marquées');
  else if (c.courbatures === 3) ajouter(2, 'fortes courbatures');

  const ratio = options.ratio ?? 1;
  if (ratio > 1.5) ajouter(2, 'charge en forte hausse');
  else if (ratio > 1.3) ajouter(1, 'charge en hausse');

  const niveau = c.douleur === 2 || score >= 5 ? 'rouge' : score >= 2 || reprise ? 'orange' : 'vert';
  return {
    niveau,
    score,
    // Toutes les raisons, avec les mots des réponses : on ne dit jamais « nuit trop courte » à quelqu'un qui a répondu « moyen ».
    cle: raisons.length ? majuscule(raisons.length > 1 ? `${raisons.slice(0, -1).join(', ')} et ${raisons[raisons.length - 1]}` : raisons[0]) : 'Tout est bon',
    raison: raisons.length ? majuscule(raisons.join(' + ')) : 'Bien dormi, rien à signaler',
  };
}
