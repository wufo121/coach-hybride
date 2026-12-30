import { limitesPoidsCible, poidsCibleSur } from './poids';
import { LIMITES } from './profil';
import type { Lieu, Niveau, ObjectifParallele, Profil, TypeCourse } from './types';

// Le formulaire de départ : trois écrans. Ce qui fausserait le plan n'est pas rempli d'avance (`null` = pas encore répondu).

export const COURSES_PROPOSEES: TypeCourse[] = ['Hyrox', '10 km', 'Semi', 'Marathon', 'Trail', 'Ultra-trail'];
const KM: Record<TypeCourse, number> = { Hyrox: 0, '10 km': 10, Semi: 21, Marathon: 42, Trail: 40, 'Ultra-trail': 140 };

export type Reponses = {
  prenom: string;
  sexe: Profil['sexe'] | null;
  age: number | null;
  poidsKg: number | null;
  tailleCm: number | null;
  zones: string[];
  consentement: boolean;
  course: TypeCourse | 'aucune' | null;
  nomCourse: string;
  km: number;
  /** Montée totale en mètres, demandée pour les trails. `null` : pas encore répondu. */
  denivele: number | null;
  date: string | null;
  enParallele: ObjectifParallele[];
  /** `null` : garder son poids. */
  poidsCibleKg: number | null;
  seances: number;
  lieu: Lieu;
  materiel: string[];
  /** Km courus par semaine en ce moment. */
  kmSemaine: number | null;
  muscu: Niveau['muscu'] | null;
  /** Charges connues pour 5 répétitions (facultatif). */
  squatKg: number | null;
  coucheKg: number | null;
};

export const REPONSES_VIDES: Reponses = {
  prenom: '', sexe: null, age: null, poidsKg: null, tailleCm: null, zones: [], consentement: false,
  course: null, nomCourse: '', km: 0, denivele: null, date: null, enParallele: [], poidsCibleKg: null, seances: 4, lieu: 'Salle complète', materiel: [],
  kmSemaine: null, muscu: null, squatKg: null, coucheKg: null,
};

const suite = (de: number, a: number, pas = 1) => Array.from({ length: Math.floor((a - de) / pas) + 1 }, (_, i) => de + i * pas);

export type Mesure = 'age' | 'poidsKg' | 'tailleCm';
/** Les trois mesures, dans l'ordre où on les demande. `repere` : la valeur devant laquelle la liste s'ouvre, jamais choisie d'avance. */
export const MESURES: { cle: Mesure; nom: string; titre: string; unite: string; repere: number; valeurs: number[] }[] = [
  { cle: 'age', nom: 'Âge', titre: 'Ton âge', unite: 'ans', repere: 30, valeurs: suite(...LIMITES.age) },
  { cle: 'poidsKg', nom: 'Poids', titre: 'Ton poids', unite: 'kg', repere: 70, valeurs: suite(...LIMITES.poidsKg) },
  { cle: 'tailleCm', nom: 'Taille', titre: 'Ta taille', unite: 'cm', repere: 172, valeurs: suite(...LIMITES.tailleCm) },
];
/** La prochaine mesure à demander, pour les enchaîner sans refermer la liste. */
export const mesureSuivante = (r: Reponses): Mesure | null => MESURES.find((m) => r[m.cle] === null)?.cle ?? null;

export const estTrail = (c: Reponses['course']) => c === 'Trail' || c === 'Ultra-trail';
/** Les distances proposées : seuls les trails varient. */
export const distancesTrail = (c: Reponses['course']): number[] => (c === 'Ultra-trail' ? suite(50, 350, 10) : suite(10, 90, 5));

/** Changer la distance redemande le dénivelé : l'ancien ne correspond plus. */
export const choisirDistance = (r: Reponses, km: number): Reponses => (r.km === km ? r : { ...r, km, denivele: null });

/** Changer de course garde la date déjà choisie. */
export const choisirCourse = (r: Reponses, course: TypeCourse | 'aucune'): Reponses =>
  (r.course === course ? r : { ...r, course, nomCourse: '', denivele: null, km: course === 'aucune' ? 0 : KM[course] });

const corpsDe = (r: Reponses) => (r.age !== null && r.poidsKg !== null && r.tailleCm !== null ? { age: r.age, poidsKg: r.poidsKg, tailleCm: r.tailleCm } : null);
/** On ne parle de poids visé qu'à ceux qui veulent en changer. */
export const viseUnPoids = (r: Reponses) => r.enParallele.includes('Perte de gras') || r.enParallele.includes('Plus de muscle');
/** Les poids visés possibles : seulement ceux sans danger (voir poids.ts). */
export function poidsVisables(r: Reponses): number[] {
  const corps = corpsDe(r);
  return corps ? suite(...limitesPoidsCible(corps)) : [];
}
/** Le poids visé retenu : le poids actuel si rien n'est choisi, toujours dans les limites sans danger. */
export function poidsVise(r: Reponses): number | null {
  const corps = corpsDe(r);
  if (!corps) return null;
  return viseUnPoids(r) && r.poidsCibleKg !== null ? poidsCibleSur(corps, r.poidsCibleKg) : corps.poidsKg;
}

/** Ce qui manque sur le premier écran, en une phrase. `null` : on peut continuer. */
export function manqueToi(r: Reponses): string | null {
  if (!r.prenom.trim()) return 'Indique ton prénom.';
  if (!r.sexe) return 'Choisis homme ou femme : le calcul des repas en dépend.';
  const m = MESURES.find((x) => r[x.cle] === null);
  if (m) return `Choisis ${m.titre.replace('T', 't')}.`;
  return r.consentement ? null : "Coche la case ci-dessus : sans ton accord, on ne peut pas créer ton plan.";
}

/** Ce qui manque sur le second écran. */
export function manqueObjectif(r: Reponses): string | null {
  if (!r.course) return 'Choisis une course, ou « Pas de course ».';
  if (r.course !== 'aucune' && !r.date) return 'Choisis la date de ta course.';
  return estTrail(r.course) && r.denivele === null ? 'Indique le dénivelé de ta course : ton plan en dépend.' : null;
}

/** Ce qui manque sur le dernier écran. */
export function manqueNiveau(r: Reponses): string | null {
  if (r.kmSemaine === null) return 'Dis combien tu cours en ce moment, même si c\'est zéro.';
  return r.muscu === null ? 'Dis si tu fais déjà de la musculation.' : null;
}

/** Le profil complet, ou `null` s'il manque une réponse. */
export function versProfil(r: Reponses): Profil | null {
  const corps = corpsDe(r);
  if (manqueToi(r) || manqueObjectif(r) || manqueNiveau(r) || !corps || !r.sexe) return null;
  const charge = (kg: number | null) => (r.muscu !== 'Jamais' && kg ? kg : undefined);
  return {
    ...corps, prenom: r.prenom.trim(), sexe: r.sexe,
    course: r.course && r.course !== 'aucune' ? { type: r.course, nom: r.nomCourse.trim() || r.course, km: r.km, date: r.date!, ...(estTrail(r.course) && r.denivele !== null ? { denivele: r.denivele } : null) } : null,
    enParallele: r.enParallele, poidsCibleKg: poidsVise(r) ?? corps.poidsKg,
    seancesParSemaine: r.seances, lieu: r.lieu, materielMaison: r.lieu === 'Maison' ? r.materiel : [], zonesSensibles: r.zones,
    niveau: { kmSemaine: r.kmSemaine!, muscu: r.muscu!, squatKg: charge(r.squatKg), coucheKg: charge(r.coucheKg) },
  };
}
