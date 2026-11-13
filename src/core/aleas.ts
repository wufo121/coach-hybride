import type { Exercice, Seance } from './types';

// Les aléas de la vie : pas le temps, fatigué, malade, en voyage, pas envie.
// Principe : personne n'est puni, la carte reste honnête (seule une vraie séance fait avancer une case),
// la santé passe avant. Seuils provisoires, à faire valider par un coach.

export type Raison = 'temps' | 'fatigue' | 'malade' | 'blesse' | 'voyage' | 'envie';

/** Ce que l'app propose pour chaque raison (texte affiché dans « Je ne peux pas »). */
export const RAISONS: { cle: Raison; libelle: string; reponse: string }[] = [
  { cle: 'temps', libelle: 'Pas le temps', reponse: 'Fais la version courte : moins de la moitié du temps, et ta case avance quand même.' },
  { cle: 'fatigue', libelle: 'Fatigué', reponse: 'Récup de 20 min (marche ou footing très lent). Ta journée est validée, ta case t\'attend.' },
  { cle: 'malade', libelle: 'Malade', reponse: 'Mets le plan en pause : la semaine et ta série sont gelées. Au retour, une semaine de reprise en douceur.' },
  { cle: 'blesse', libelle: 'Blessé', reponse: 'Pause, et si la douleur dure plus de 3 jours, demande l\'avis d\'un médecin ou d\'un kiné. Au retour, une semaine de reprise.' },
  { cle: 'voyage', libelle: 'En voyage', reponse: 'Version courte si tu as un moment (au poids du corps pour le renfo), sinon une pause le temps du voyage.' },
  { cle: 'envie', libelle: 'Pas envie', reponse: 'Ok, aucune pression. Ta case t\'attend, reviens quand tu veux.' },
];

/** Durées de pause proposées, en jours. */
export const DUREES_PAUSE = [3, 7, 14];
/** Après une pause : une semaine de séances allégées. */
export const JOURS_REPRISE = 7;
/** Une récup valide la journée, mais ne fait pas avancer la carte. */
export const RECUP = 'recov' as const;

/** Normal, version courte (« pas le temps ») ou reprise après une pause. */
export type Format = 'normal' | 'courte' | 'reprise';

/** Ajuste une séance : version courte ≈ 45 % (20 min au moins), reprise = 70 %. Jamais plus longue que prévu. */
export function ajusterSeance(s: Seance, f: Format): Seance {
  if (f === 'normal') return s;
  const cible = Math.round((s.dureeMin * (f === 'courte' ? 0.45 : 0.7)) / 5) * 5;
  const dureeMin = Math.min(s.dureeMin, Math.max(f === 'courte' ? 20 : 15, cible));
  const r = dureeMin / s.dureeMin;
  return {
    ...s,
    nom: f === 'courte' ? `${s.nom} · version courte` : s.nom,
    dureeMin,
    km: s.km ? Math.round(s.km * r * 2) / 2 : undefined,
    denivele: s.denivele ? Math.round((s.denivele * r) / 50) * 50 : undefined,
  };
}

/** Version courte : 3 exercices, moitié des séries. Reprise : 70 % des séries, charges à 90 %. */
export function ajusterExercices(ex: Exercice[], f: Format): Exercice[] {
  if (f === 'courte') return ex.slice(0, 3).map((e) => ({ ...e, series: Math.max(1, Math.ceil(e.series / 2)) }));
  if (f === 'reprise') return ex.map((e) => ({ ...e, series: Math.max(1, Math.round(e.series * 0.7)), chargeKg: Math.round((e.chargeKg * 0.9) / 2.5) * 2.5 }));
  return ex;
}

/** Feu rouge : avec une vraie douleur, repos complet ; sinon une récup est proposée. */
export function conseilFeuRouge(douleur: number): { recup: boolean; texte: string } {
  return douleur >= 2
    ? { recup: false, texte: 'Douleur : repos complet aujourd\'hui. Si elle dure plus de 3 jours, demande l\'avis d\'un médecin ou d\'un kiné.' }
    : { recup: true, texte: 'Feu rouge : on ne force pas. Une récup de 20 min valide ta journée ; ta case t\'attend.' };
}

export type Bilan = { messages: string[]; proposerJours: number | null };

/**
 * Bilan des semaines passées (montré une fois par semaine). Il propose, il n'impose jamais.
 * - 2 semaines de suite sous la moitié des cases : proposer un jour de moins.
 * - Course trop proche pour le rythme réel : le dire, et proposer de viser l'arrivée plutôt qu'un chrono.
 */
export function bilanSemaines(p: {
  casesPassees: number[];
  casesParSemaine: number;
  seancesParSemaine: number;
  casesAvantCourse: number | null;
  joursAvantCourse: number | null;
}): Bilan | null {
  const messages: string[] = [];
  let proposerJours: number | null = null;
  const [a, b] = p.casesPassees.slice(-2);
  const n = p.casesParSemaine;
  if (b !== undefined && a < n / 2 && b < n / 2 && p.seancesParSemaine > 1) {
    proposerJours = p.seancesParSemaine - 1;
    messages.push(`Les 2 dernières semaines : ${a} puis ${b} cases sur ${n}. Un plan à ${proposerJours} jours collerait mieux à ta vie : moins de pression, et tu avances quand même.`);
  }
  const recentes = p.casesPassees.slice(-4);
  const rythme = recentes.length >= 2 ? recentes.reduce((x, y) => x + y, 0) / recentes.length : null;
  if (rythme && p.casesAvantCourse && p.joursAvantCourse !== null && p.casesAvantCourse > 0) {
    const semainesNecessaires = p.casesAvantCourse / rythme;
    const semainesRestantes = p.joursAvantCourse / 7;
    if (semainesNecessaires > semainesRestantes * 1.15) {
      messages.push(`À ton rythme (environ ${Math.round(rythme * 10) / 10} cases par semaine), il faudrait ${Math.ceil(semainesNecessaires)} semaines pour finir le plan ; la course est dans ${Math.floor(semainesRestantes)}. Tu peux viser de la finir sereinement plutôt qu'un chrono.`);
    }
  }
  return messages.length ? { messages, proposerJours } : null;
}
