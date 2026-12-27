import { AVATAR_DEPART, type Avatar } from './avatar';
import { chronoValide, VOLUME_DEBUTANT } from './niveau';
import { dateDansSemaines } from './plan';
import { alertePoidsCible, poidsCibleSur } from './poids';
import { LIMITES } from './profil';
import type { Lieu, Niveau, ObjectifParallele, Profil, TypeCourse } from './types';

// L'inscription : une question par écran, l'objectif d'abord, le plan au bout.
// Rien n'est rempli d'avance : une réponse absente vaut `null`, et on dit ce qui manque.

export const COURSES_VISEES: TypeCourse[] = ['Hyrox', '10 km', 'Semi', 'Marathon', 'Trail', 'Ultra-trail'];
/** Distance de départ de chaque course ; seuls les trails la font varier. */
export const KM_COURSE: Record<TypeCourse, number> = { Hyrox: 0, '10 km': 10, Semi: 21, Marathon: 42, Trail: 40, 'Ultra-trail': 140 };
export const estTrail = (t: Reponses['course']) => t === 'Trail' || t === 'Ultra-trail';
/** Délai et distance acceptés. */
export const LIMITES_COURSE = { semaines: [2, 100], km: [10, 350] } as const;

export type Reponses = {
  /** `aucune` : pas de course en vue. `null` : pas encore répondu. */
  course: TypeCourse | 'aucune' | null;
  nomCourse: string;
  km: number | null;
  semaines: number | null;
  enParallele: ObjectifParallele[];
  niveau: Niveau['course'] | null;
  volumeKm: number | null;
  /** Chrono récent, facultatif. */
  chronoKm: number | null;
  chronoMin: number | null;
  muscu: Niveau['muscu'] | null;
  seances: number | null;
  lieu: Lieu | null;
  materiel: string[];
  consentement: boolean;
  prenom: string;
  sexe: Profil['sexe'] | null;
  age: number | null;
  tailleCm: number | null;
  poidsKg: number | null;
  butPoids: 'garder' | 'changer' | null;
  poidsCibleKg: number | null;
  zones: string[];
};

export const REPONSES_VIDES: Reponses = {
  course: null, nomCourse: '', km: null, semaines: null, enParallele: [], niveau: null, volumeKm: null, chronoKm: null, chronoMin: null, muscu: null,
  seances: null, lieu: null, materiel: [], consentement: false, prenom: '', sexe: null, age: null, tailleCm: null, poidsKg: null,
  butPoids: null, poidsCibleKg: null, zones: [],
};

export type EcranInscription =
  | 'objectif' | 'date' | 'parallele' | 'niveau' | 'reperes' | 'muscu' | 'seances' | 'lieu' | 'materiel'
  | 'sante' | 'corps' | 'poids' | 'avatar';

/** Les écrans du parcours. Une question inutile disparaît : le total affiché ne peut que diminuer. */
export function ecransInscription(r: Reponses): EcranInscription[] {
  const ecrans: (EcranInscription | false)[] = [
    'objectif', r.course !== 'aucune' && 'date', 'parallele',
    'niveau', r.niveau !== 'Débutant' && 'reperes', 'muscu',
    'seances', 'lieu', r.lieu !== 'Salle complète' && 'materiel',
    // Le consentement passe avant la première donnée de santé.
    'sante', 'corps', 'poids', 'avatar',
  ];
  return ecrans.filter((e) => e !== false);
}

const dans = (v: number | null, [min, max]: readonly [number, number]) => v !== null && v >= min && v <= max;

/** Le profil physique, une fois rempli. */
export const corpsDe = (r: Reponses) =>
  (r.age !== null && r.tailleCm !== null && r.poidsKg !== null ? { age: r.age, tailleCm: r.tailleCm, poidsKg: r.poidsKg } : null);

/** Ce qui manque pour quitter un écran, en une phrase. `null` : on peut continuer. */
export function manque(ecran: EcranInscription, r: Reponses): string | null {
  switch (ecran) {
    case 'objectif': return r.course ? null : 'Choisis une course, ou « Pas de course en vue ».';
    case 'date':
      if (estTrail(r.course) && !dans(r.km, LIMITES_COURSE.km)) return `Indique la distance, entre ${LIMITES_COURSE.km[0]} et ${LIMITES_COURSE.km[1]} km.`;
      return dans(r.semaines, LIMITES_COURSE.semaines) ? null : `Indique dans combien de semaines, entre ${LIMITES_COURSE.semaines[0]} et ${LIMITES_COURSE.semaines[1]}.`;
    case 'niveau': return r.niveau ? null : 'Choisis le niveau qui te ressemble le plus.';
    case 'reperes':
      if (r.volumeKm === null) return 'Choisis combien tu cours par semaine. Une estimation suffit.';
      if ((r.chronoKm === null) !== (r.chronoMin === null)) return 'Il manque la distance ou le temps de ton chrono. Tu peux aussi laisser les deux vides.';
      return r.chronoKm !== null && r.chronoMin !== null && !chronoValide({ km: r.chronoKm, min: r.chronoMin })
        ? 'Ce temps ne colle pas avec la distance. Vérifie-le : il est en minutes.' : null;
    case 'muscu': return r.muscu ? null : 'Choisis la réponse la plus proche.';
    case 'seances': return dans(r.seances, LIMITES.seancesParSemaine) ? null : 'Choisis un nombre de séances.';
    case 'lieu': return r.lieu ? null : "Choisis où tu t'entraînes.";
    case 'sante': return r.consentement ? null : 'Coche la case pour continuer : sans ton accord, on ne peut pas te poser les questions suivantes.';
    case 'corps':
      if (!r.prenom.trim()) return 'Indique ton prénom.';
      if (!r.sexe) return 'Choisis homme ou femme : le calcul des calories en dépend.';
      if (!dans(r.age, LIMITES.age)) return `Indique ton âge, entre ${LIMITES.age[0]} et ${LIMITES.age[1]} ans.`;
      if (!dans(r.tailleCm, LIMITES.tailleCm)) return `Indique ta taille en centimètres, entre ${LIMITES.tailleCm[0]} et ${LIMITES.tailleCm[1]}.`;
      return dans(r.poidsKg, LIMITES.poidsKg) ? null : `Indique ton poids, entre ${LIMITES.poidsKg[0]} et ${LIMITES.poidsKg[1]} kg.`;
    case 'poids': {
      if (!r.butPoids) return 'Choisis si tu gardes ton poids ou si tu vises un autre.';
      if (r.butPoids === 'garder') return null;
      const corps = corpsDe(r);
      if (r.poidsCibleKg === null) return 'Indique le poids que tu vises.';
      return corps ? alertePoidsCible(corps, r.poidsCibleKg) : null;
    }
    default: return null;
  }
}

/** Le premier écran incomplet, ou `null` quand tout est prêt. */
export const premierIncomplet = (r: Reponses) => ecransInscription(r).find((e) => manque(e, r) !== null) ?? null;

/** Le profil complet, ou `null` s'il manque une réponse. */
export function versProfil(r: Reponses, aujourdhui: Date = new Date()): Profil | null {
  const corps = corpsDe(r);
  if (premierIncomplet(r) || !corps) return null;
  const type = r.course === 'aucune' ? null : r.course;
  const debute = r.niveau === 'Débutant';
  return {
    ...corps, prenom: r.prenom.trim(), sexe: r.sexe!,
    course: type ? { type, nom: r.nomCourse.trim() || type, km: estTrail(type) ? r.km! : KM_COURSE[type], date: dateDansSemaines(r.semaines!, aujourdhui) } : null,
    enParallele: r.enParallele, poidsCibleKg: poidsCibleSur(corps, r.butPoids === 'changer' ? r.poidsCibleKg! : corps.poidsKg),
    seancesParSemaine: r.seances!, lieu: r.lieu!, materielMaison: r.lieu === 'Maison' ? r.materiel : [], zonesSensibles: r.zones,
    niveau: {
      course: r.niveau!, muscu: r.muscu!, volumeKm: debute ? VOLUME_DEBUTANT : r.volumeKm!,
      chrono: !debute && r.chronoKm !== null && r.chronoMin !== null ? { km: r.chronoKm, min: r.chronoMin } : null,
    },
  };
}

/** Relit des réponses gardées sur l'appareil. Une réponse d'une autre forme (ancienne version) est oubliée. */
export function lireReponses(brut: unknown): Reponses {
  const recu = (typeof brut === 'object' && brut !== null ? brut : {}) as Record<string, unknown>;
  const textes = ['course', 'niveau', 'muscu', 'lieu', 'sexe', 'butPoids'];
  const lues = Object.entries(REPONSES_VIDES).map(([cle, vide]) => {
    const v = recu[cle];
    const bon = Array.isArray(vide) ? Array.isArray(v) && v.every((x) => typeof x === 'string')
      : vide === null ? typeof v === (textes.includes(cle) ? 'string' : 'number')
      : typeof v === typeof vide;
    return [cle, bon ? v : vide];
  });
  return Object.fromEntries(lues) as Reponses;
}

/** Trois avatars prêts à partir, avec seulement des pièces libres dès le départ. */
export const AVATARS_EXPRESS: Avatar[] = [
  AVATAR_DEPART,
  { ...AVATAR_DEPART, peau: 'brune', yeux: 'cils', coiffure: 'tresses', cheveux: 'noir', tete: 'rien', haut: 'debardeur', haut_couleur: 'corail', bas: 'legging', chaussures_couleur: 'citron' },
  { ...AVATAR_DEPART, peau: 'claire', coiffure: 'queue', cheveux: 'roux', yeux: 'cils', tete: 'casquette', tete_couleur: 'menthe', haut_couleur: 'menthe', bas_couleur: 'noir', chaussures_couleur: 'lilas' },
];

/** Ce qu'on peut avoir à la maison, et les zones à ménager (mêmes listes à l'inscription et dans le profil). */
export const MATERIEL = ['Haltères', 'Kettlebell', 'Barre + poids', 'Banc', 'Barre de traction', 'Élastiques', 'Corde à sauter', 'Rameur'];
export const ZONES = ['Genou', 'Dos', 'Épaule', 'Cheville'];
