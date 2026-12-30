import { seancePour } from './denivele';
import { planSemaine } from './plan';
import { SEANCES } from './seances';
import type { Niveau, Profil } from './types';

// Le niveau de départ : ce que la personne court et soulève déjà. Le plan part de là, pas d'une semaine pareille pour tous.
// Seuils provisoires, à faire valider par un coach.

export const KM_PROPOSES = [0, 10, 20, 30, 40, 50, 60, 80];
export const MUSCU = ['Jamais', 'Un peu', 'Régulièrement'] as const;
/** Charges proposées pour 5 répétitions, en kg. */
export const CHARGES_PROPOSEES = Array.from({ length: 47 }, (_, i) => 20 + i * 5);

/** Une date sans course en vue : pour mesurer une semaine normale, sans relâche. */
const LOIN = new Date(2000, 0, 1);
type ProfilVolume = Pick<Profil, 'course' | 'seancesParSemaine' | 'enParallele' | 'niveau'>;

/** Km de course de la première semaine du plan, pour un volume donné (1 : les séances du catalogue). */
export const kmPremiereSemaine = (p: ProfilVolume, volume: number): number =>
  planSemaine(p).flatMap((e) => e.efforts).filter((id) => SEANCES[id].type === 'course')
    .reduce((a, id) => a + (seancePour(id, p.course, { semaine: 0, volume }, LOIN).km ?? 0), 0);

const VOLUME_MIN = 0.3;
const VOLUME_MAX = 1.5;
/** Le volume de départ : le plus grand qui ne dépasse pas ce que la personne court déjà. 1 si on ne le sait pas. */
export function volumeDepart(p: ProfilVolume): number {
  if (!p.niveau) return 1;
  for (let v = VOLUME_MAX; v > VOLUME_MIN; v -= 0.05) if (kmPremiereSemaine(p, v) <= p.niveau.kmSemaine * 1.05) return v;
  return VOLUME_MIN;
}

/** Relit un niveau enregistré. `undefined` : compte d'avant la question, ou donnée abîmée. */
export function lireNiveau(x: unknown): Niveau | undefined {
  const n = x as Partial<Niveau> | null | undefined;
  return n && typeof n.kmSemaine === 'number' && MUSCU.some((m) => m === n.muscu) ? (n as Niveau) : undefined;
}
