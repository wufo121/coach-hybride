import { SEANCES } from './seances';
import type { IdSeance, Niveau, Seance } from './types';

// Le niveau : ce que la personne fait déjà. Il règle les allures, la durée des courses et le départ en musculation.
// Principe : on part du volume d'aujourd'hui et on monte doucement, sans jamais dépasser la séance type.
// Seuils provisoires, à faire valider par un coach.

export const NIVEAUX: { cle: Niveau['course']; titre: string; detail: string }[] = [
  { cle: 'Débutant', titre: 'Je débute', detail: 'Je ne cours pas, ou presque' },
  { cle: 'Occasionnel', titre: 'Je cours parfois', detail: 'De temps en temps, sans plan' },
  { cle: 'Régulier', titre: "Je m'entraîne régulièrement", detail: 'Toutes les semaines ou presque' },
];
export const MUSCU: { cle: Niveau['muscu']; titre: string; detail: string }[] = [
  { cle: 'Jamais', titre: 'Jamais, ou presque', detail: 'On commence léger, avec haltères et élastiques' },
  { cle: 'Un peu', titre: 'Un peu', detail: 'Je connais les mouvements de base' },
  { cle: 'Régulièrement', titre: 'Régulièrement', detail: "Je m'entraîne à la barre" },
];
/** Kilomètres courus par semaine : la valeur du milieu sert au calcul. */
export const VOLUMES: { km: number; libelle: string }[] = [
  { km: 5, libelle: 'Moins de 10 km' }, { km: 17, libelle: '10 à 25 km' }, { km: 35, libelle: '25 à 45 km' }, { km: 55, libelle: 'Plus de 45 km' },
];
/** Un débutant commence à ce volume, réparti entre course et marche. */
export const VOLUME_DEBUTANT = 5;
/** Les distances d'un chrono récent. */
export const DISTANCES_CHRONO: { km: number; libelle: string }[] = [
  { km: 5, libelle: '5 km' }, { km: 10, libelle: '10 km' }, { km: 21.1, libelle: 'Semi' }, { km: 42.2, libelle: 'Marathon' },
];

/** Un chrono crédible : entre 2 min 30 et 12 min au kilomètre. */
export const chronoValide = (c: { km: number; min: number }) => c.min / c.km >= 2.5 && c.min / c.km <= 12;

/** Allure facile sans chrono, en secondes par km : prudente exprès. */
const FACILE: Record<Niveau['course'], number> = { Débutant: 480, Occasionnel: 410, Régulier: 360 };
/** Une allure facile, où l'on peut parler, est environ 28 % plus lente que l'allure d'un 10 km. */
const FACILE_SUR_10KM = 1.28;

export type Allures = { facile: number; tempo: number; rapide: number; recup: number };

/** Les allures en secondes par km. Avec un chrono, formule de Riegel pour l'équivalent sur 10 km. */
export function allures(n: Niveau): Allures {
  const dix = n.chrono && chronoValide(n.chrono)
    ? (n.chrono.min * 60 * (10 / n.chrono.km) ** 1.06) / 10
    : FACILE[n.course] / FACILE_SUR_10KM;
  return { facile: dix * FACILE_SUR_10KM, tempo: dix * 1.06, rapide: dix * 0.97, recup: dix * 1.45 };
}

/** « 6:50 » */
export function formaterAllure(secKm: number): string {
  const s = Math.round(secKm / 5) * 5;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Le volume monte de 7 % par semaine de plan faite. */
const volumeActuel = (n: Niveau, semaines: number) => Math.max(VOLUME_DEBUTANT, n.volumeKm) * 1.07 ** Math.min(52, Math.max(0, semaines));

const a5 = (min: number) => Math.round(min / 5) * 5;
const aDemi = (km: number) => Math.round(km * 2) / 2;

/** En montagne on avance moins vite : le même effort donne moins de kilomètres. */
const TERRAIN: Partial<Record<IdSeance, number>> = { long: 1.29, rando: 1.8 };

/** Une course continue : une part du volume de la semaine, jamais plus longue que la séance type. */
function continue_(id: IdSeance, part: number, kmMin: number, secKm: number, volume: number): Seance {
  const s = SEANCES[id];
  const allure = secKm * (TERRAIN[id] ?? 1);
  // La part du volume se compte en temps sur le plat : le dénivelé ne rallonge pas la séance.
  const dureeMin = Math.min(s.dureeMin, Math.max(20, a5((Math.max(kmMin, volume * part) * secKm) / 60)));
  return {
    ...s, dureeMin, km: aDemi((dureeMin * 60) / allure), allureSecKm: allure,
    denivele: s.denivele ? Math.round((s.denivele * dureeMin) / s.dureeMin / 50) * 50 : undefined,
  };
}

/** Une séance de fractions : moins de répétitions quand on court peu. */
function fractions(id: 'frac' | 'cotes' | 'tempo', a: Allures, volume: number): Seance {
  const s = SEANCES[id];
  const petit = volume < 20, moyen = volume < 30;
  if (id === 'frac') {
    const n = petit ? 3 : moyen ? 4 : 5;
    return { ...s, nom: `Fractionné ${n} × 1 000 m`, repetitions: n, allureSecKm: a.rapide,
      dureeMin: a5(25 + n * (a.rapide / 60 + 2)), km: aDemi((25 * 60) / a.facile + n + (n * 120) / a.recup) };
  }
  if (id === 'cotes') {
    const n = petit ? 4 : moyen ? 6 : 8;
    const dureeMin = a5(25 + n * 4);
    return { ...s, nom: `Côtes ${n} × 2 min`, repetitions: n, dureeMin, km: aDemi((dureeMin * 60) / (a.facile * 1.1)), denivele: n * 50 };
  }
  const n = petit ? 1 : moyen ? 2 : 3;
  return { ...s, nom: `Tempo ${n} × 10 min`, repetitions: n, allureSecKm: a.tempo,
    dureeMin: a5(17 + n * 13), km: aDemi((17 * 60) / a.facile + (n * 600) / a.tempo + (n * 180) / a.recup) };
}

/**
 * La séance telle que cette personne doit la faire. Sans niveau connu (compte d'avant les questions), la séance type.
 * `semainesFaites` : semaines du plan déjà faites, pour monter en douceur.
 */
export function seancePour(id: IdSeance, niveau?: Niveau, semainesFaites = 0): Seance {
  const s = SEANCES[id];
  if (!niveau || s.type === 'force') return s;
  const a = allures(niveau);
  const volume = volumeActuel(niveau, semainesFaites);
  switch (id) {
    case 'frac': case 'cotes': case 'tempo': return fractions(id, a, volume);
    case 'long': case 'longr': return continue_(id, 0.4, 5, a.facile, volume);
    case 'rando': return continue_(id, 0.35, 5, a.facile, volume);
    case 'recov': return { ...s, km: aDemi((s.dureeMin * 60) / a.recup), allureSecKm: a.recup };
    default: return continue_(id, 0.3, 3, a.facile, volume);
  }
}

/** Le matériel proposé en salle à quelqu'un qui n'a jamais fait de musculation : pas de barre, pas de tractions. */
export const MATERIEL_DEBUT = ['Haltères', 'Kettlebell', 'Élastiques'];

const DEPART_CHARGE: Record<Niveau['muscu'], number> = { Jamais: 0.4, 'Un peu': 0.6, Régulièrement: 1 };
/** Une barre de salle vide pèse 20 kg. */
const BARRE_VIDE = 20;

/** La charge de départ : la charge type (homme de 75 kg entraîné), ramenée à l'expérience, au poids et au sexe. */
export function chargeDeDepart(chargeKg: number, barre: boolean, p: { niveau?: Niveau; poidsKg?: number; sexe?: 'Homme' | 'Femme' }): number {
  if (!p.niveau || chargeKg <= 0) return chargeKg;
  const poids = Math.min(1.2, Math.max(0.6, (p.poidsKg ?? 75) / 75));
  const kg = chargeKg * DEPART_CHARGE[p.niveau.muscu] * poids * (p.sexe === 'Femme' ? 0.65 : 1);
  return Math.max(barre ? BARRE_VIDE : 2.5, Math.floor(kg / 2.5) * 2.5);
}

/** Relit un niveau enregistré. Incomplet ou inconnu : `undefined`, le plan type s'applique. */
export function lireNiveau(brut: unknown): Niveau | undefined {
  if (typeof brut !== 'object' || brut === null) return undefined;
  const n = brut as Partial<Niveau>;
  const c = n.chrono;
  if (!NIVEAUX.some((x) => x.cle === n.course) || !MUSCU.some((x) => x.cle === n.muscu) || typeof n.volumeKm !== 'number') return undefined;
  const chrono = c && typeof c.km === 'number' && typeof c.min === 'number' && chronoValide(c) ? { km: c.km, min: c.min } : null;
  return { course: n.course!, muscu: n.muscu!, volumeKm: n.volumeKm, chrono };
}
