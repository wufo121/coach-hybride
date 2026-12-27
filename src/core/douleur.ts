import type { CheckIn } from './types';

// La douleur ne s'oublie pas d'un jour à l'autre : l'app redemande des nouvelles, puis fait reprendre par paliers.
// Seuils provisoires, à faire valider par un professionnel de santé. L'app ne pose aucun diagnostic.

export type SuiviDouleur = {
  zone?: string;
  /** Le pire signalé depuis le début : 1 gêne, 2 douleur. */
  niveau: 1 | 2;
  /** Jours depuis la première fois. */
  jours: number;
  /** Check-ins de suite sans douleur. */
  sansDouleur: number;
};

/** Au-delà, on conseille de voir quelqu'un. */
export const JOURS_AVANT_AVIS = 3;
/** Après une vraie douleur : 3 check-ins sans douleur avant de retrouver le plan normal (1 en récup, 2 en facile). */
export const JOURS_DE_REPRISE_DOULEUR = 3;

/** Le suivi après la réponse du jour. `avant` : le suivi de ce matin. */
export function suivreDouleur(avant: SuiviDouleur | null, c: Pick<CheckIn, 'douleur' | 'zoneDouleur'>): SuiviDouleur | null {
  if (c.douleur > 0) {
    const zone = c.zoneDouleur ?? avant?.zone;
    const memeZone = !!avant && avant.zone === zone;
    return { zone, niveau: avant?.niveau === 2 || c.douleur === 2 ? 2 : 1, jours: memeZone ? avant.jours : 0, sansDouleur: 0 };
  }
  // Une simple gêne disparue : on n'en parle plus.
  if (!avant || avant.niveau === 1) return null;
  const sansDouleur = avant.sansDouleur + 1;
  return sansDouleur > JOURS_DE_REPRISE_DOULEUR ? null : { ...avant, sansDouleur };
}

/** Le palier de reprise du jour. 1 : récup ou renfo léger. 2 : séances faciles, à 70 %. `null` : rien à ménager. */
export function palierReprise(d: SuiviDouleur | null): 1 | 2 | null {
  if (!d || d.niveau === 1) return null;
  return d.sansDouleur <= 1 ? 1 : 2;
}

const FEMININES = ['Cheville', 'Hanche'];
/** « ton genou », « ta cheville », « ton épaule », ou « ta douleur » quand on ne sait pas où. */
export const taZone = (zone?: string) => (!zone ? 'ta douleur' : `${FEMININES.includes(zone) ? 'ta' : 'ton'} ${zone.toLowerCase()}`);
/** « une douleur au genou », « une douleur à la cheville ». */
export const laZone = (zone?: string) => `une douleur${!zone ? '' : ` ${zone === 'Épaule' ? 'à l\'' : FEMININES.includes(zone) ? 'à la ' : 'au '}${zone.toLowerCase()}`}`;

/** Ce qu'on explique pendant la reprise. */
export function texteReprise(d: SuiviDouleur): string {
  const reste = JOURS_DE_REPRISE_DOULEUR - d.sansDouleur;
  const suite = reste > 0 ? ` Encore ${reste} check-in${reste > 1 ? 's' : ''} sans douleur, puis le plan normal.` : ' Demain, si tout va bien, tu retrouves le plan normal.';
  if (palierReprise(d) === 1) return `On y va doucement avec ${taZone(d.zone)} : 20 minutes tranquilles, en marchant si besoin. Arrête si la douleur revient.${suite}`;
  return `${majuscule(taZone(d.zone))} va mieux : séance facile, à 70 %. Arrête si la douleur revient.${suite}`;
}
const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
