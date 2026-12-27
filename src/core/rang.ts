// Les rangs : les points d'effort changent la matière du disque, de la gomme à l'or. Seuils provisoires.
// Les points ne se perdent jamais : arrêter quelques jours ne fait pas redescendre.
// Une séance sautée ne rapporte rien ; une récup, si (c'est un effort).

export const PALIERS = ['Gomme', 'Fonte', 'Acier', 'Bronze', 'Argent', 'Or'] as const;
export const DIVISIONS = ['I', 'II', 'III'] as const;
export const LEGENDE = 'Légende';
/** 6 paliers × 3 divisions, puis Légende : 19 marches (0 à 18). */
export const DERNIERE_MARCHE = PALIERS.length * DIVISIONS.length;

/** Points nécessaires pour atteindre la marche k : 0, 500, 1 400, 2 600, 4 000… (environ 1 000 points par semaine d'entraînement). */
export function seuilMarche(k: number): number {
  return k <= 0 ? 0 : Math.round((500 * k ** 1.5) / 100) * 100;
}

export type Rang = {
  marche: number;
  /** 0 = Gomme … 5 = Or, 6 = Légende. */
  palier: number;
  nom: string;
  division: string | null;
  /** Avancement vers la marche suivante, de 0 à 1 (1 en Légende). */
  progression: number;
  /** Points qui manquent pour la marche suivante (0 en Légende). */
  reste: number;
  prochain: string | null;
};

const nomMarche = (k: number) => (k >= DERNIERE_MARCHE ? LEGENDE : `${PALIERS[Math.floor(k / 3)]} ${DIVISIONS[k % 3]}`);

export function rangPour(points: number): Rang {
  let k = 0;
  while (k < DERNIERE_MARCHE && points >= seuilMarche(k + 1)) k++;
  const legende = k >= DERNIERE_MARCHE;
  const bas = seuilMarche(k);
  const haut = legende ? bas : seuilMarche(k + 1);
  return {
    marche: k,
    palier: Math.floor(k / 3),
    nom: nomMarche(k),
    division: legende ? null : DIVISIONS[k % 3],
    progression: legende ? 1 : (points - bas) / (haut - bas),
    reste: legende ? 0 : haut - points,
    prochain: legende ? null : nomMarche(k + 1),
  };
}

/** Le nouveau rang si `avant` → `apres` fait changer de marche, sinon `null`. */
export function rangMonte(avant: number, apres: number): string | null {
  const a = rangPour(avant);
  const b = rangPour(apres);
  return b.marche > a.marche ? b.nom : null;
}

/** « environ 2 séances » pour atteindre la marche suivante, d'après les points moyens par séance. */
export function seancesPourMonter(reste: number, pointsParSeance: number): number {
  return Math.max(1, Math.ceil(reste / Math.max(1, pointsParSeance)));
}

export type Comparaison = { titre: string; valeur: string; detail: string; hausse: boolean | null };

/**
 * Toi contre toi : cette semaine contre ta moyenne des 4 dernières, et les 4 dernières semaines contre les 4 d'avant.
 * `null` quand il n'y a pas assez d'historique.
 */
export function comparerSoi(chargeSemaine: number, semainesPassees: number[]): Comparaison[] {
  const moyenne = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
  const ecart = (a: number, b: number) => Math.round(((a - b) / Math.max(1, b)) * 100);
  const signe = (n: number) => `${n > 0 ? '+' : ''}${n} %`;
  const res: Comparaison[] = [];
  const recentes = semainesPassees.slice(-4).filter((v) => v > 0);
  if (recentes.length) {
    const e = ecart(chargeSemaine, moyenne(recentes));
    res.push({ titre: 'Cette semaine', valeur: signe(e), detail: `contre ta moyenne (${Math.round(moyenne(recentes))} de charge)`, hausse: e === 0 ? null : e > 0 });
  }
  if (semainesPassees.length >= 8) {
    const a = semainesPassees.slice(-4).reduce((x, y) => x + y, 0);
    const b = semainesPassees.slice(-8, -4).reduce((x, y) => x + y, 0);
    if (b > 0) {
      const e = ecart(a, b);
      res.push({ titre: '4 dernières semaines', valeur: signe(e), detail: 'contre les 4 d\'avant', hausse: e === 0 ? null : e > 0 });
    }
  }
  return res;
}
