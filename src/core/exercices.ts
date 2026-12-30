import { chargePour, maxApresSeance, maxDepart, type Maxis, type Reference, type SerieMesuree } from './charges';
import { prescrire, type But, type Role } from './progression';
import type { Exercice, Profil } from './types';

// Chaque mouvement a plusieurs variantes, de la plus équipée à celle au poids du corps.
// On prend la première variante que le matériel de l'utilisateur permet.
// Les séries et répétitions viennent de progression.ts, les charges de charges.ts.

/** `part` : max de l'exercice par rapport au max de référence (squat ou développé couché). Absente : poids du corps. */
type Variante = { nom: string; materiel: string[]; part?: number; reps?: number };
type Mouvement = { variantes: Variante[]; role: Role; ref?: Reference };

const SALLE = ['salle'];

const MOUVEMENTS: Record<string, Mouvement> = {
  squat: { role: 'principal', ref: 'squat', variantes: [
    { nom: 'Squat barre', part: 1, materiel: SALLE },
    { nom: 'Squat barre', part: 1, materiel: ['Barre + poids'] },
    { nom: 'Goblet squat', part: 0.35, materiel: ['Kettlebell'] },
    { nom: 'Squat haltères', part: 0.5, materiel: ['Haltères'] },
    { nom: 'Squat sauté', reps: 8, materiel: [] },
  ] },
  rdl: { role: 'principal', ref: 'squat', variantes: [
    { nom: 'Soulevé de terre roumain', part: 0.8, materiel: SALLE },
    { nom: 'Soulevé de terre roumain', part: 0.8, materiel: ['Barre + poids'] },
    { nom: 'Soulevé roumain haltères', part: 0.5, materiel: ['Haltères'] },
    { nom: 'Pont fessier une jambe', reps: 12, materiel: [] },
  ] },
  fente: { role: 'accessoire', ref: 'squat', variantes: [
    { nom: 'Fentes marchées', part: 0.3, materiel: SALLE },
    { nom: 'Fentes marchées', part: 0.3, materiel: ['Haltères'] },
    { nom: 'Fentes marchées', reps: 12, materiel: [] },
  ] },
  mollets: { role: 'isolation', ref: 'squat', variantes: [
    { nom: 'Mollets debout', part: 0.5, materiel: SALLE },
    { nom: 'Mollets debout', part: 0.4, materiel: ['Haltères'] },
    { nom: 'Mollets sur une marche', reps: 15, materiel: [] },
  ] },
  couche: { role: 'principal', ref: 'couche', variantes: [
    { nom: 'Développé couché', part: 1, materiel: SALLE },
    { nom: 'Développé couché', part: 1, materiel: ['Banc', 'Barre + poids'] },
    { nom: 'Développé haltères', part: 0.4, materiel: ['Haltères'] },
    { nom: 'Pompes', reps: 10, materiel: [] },
  ] },
  tirage: { role: 'accessoire', ref: 'couche', variantes: [
    { nom: 'Tirage vertical', part: 0.8, materiel: SALLE },
    { nom: 'Tractions', reps: 6, materiel: ['Barre de traction'] },
    { nom: 'Tirage élastique', reps: 12, materiel: ['Élastiques'] },
    { nom: 'Rowing inversé sous table', reps: 10, materiel: [] },
  ] },
  rowing: { role: 'accessoire', ref: 'couche', variantes: [
    { nom: 'Rowing barre', part: 0.8, materiel: SALLE },
    { nom: 'Rowing barre', part: 0.8, materiel: ['Barre + poids'] },
    { nom: 'Rowing haltères', part: 0.35, materiel: ['Haltères'] },
    { nom: 'Rowing élastique', reps: 12, materiel: ['Élastiques'] },
    { nom: 'Rowing inversé sous table', reps: 10, materiel: [] },
  ] },
  militaire: { role: 'accessoire', ref: 'couche', variantes: [
    { nom: 'Développé militaire', part: 0.6, materiel: SALLE },
    { nom: 'Développé militaire haltères', part: 0.24, materiel: ['Haltères'] },
    { nom: 'Pompes piquées', reps: 8, materiel: [] },
  ] },
  gainage: { role: 'gainage', variantes: [{ nom: 'Gainage 45 s', materiel: [] }] },
  lateral: { role: 'gainage', variantes: [{ nom: 'Gainage latéral 30 s par côté', materiel: [] }] },
  mobilite: { role: 'gainage', variantes: [{ nom: 'Mobilité hanches et chevilles 5 min', materiel: [] }] },
  pont: { role: 'isolation', variantes: [{ nom: 'Pont fessier', reps: 12, materiel: [] }] },
};

/** Les séances de force guidées série par série. */
export type SeanceGuidee = 'bas' | 'haut' | 'complet' | 'complet2' | 'leger';
export const estGuidee = (id: string): id is SeanceGuidee => id in CONTENU;

// Une seule charge lourde pour les jambes par séance, et des mollets pour la course.
const CONTENU: Record<SeanceGuidee, string[]> = {
  bas: ['squat', 'rdl', 'fente', 'mollets', 'gainage'],
  haut: ['couche', 'tirage', 'militaire', 'rowing', 'gainage'],
  complet: ['squat', 'couche', 'rowing', 'mollets', 'gainage'],
  complet2: ['rdl', 'militaire', 'tirage', 'fente', 'gainage'],
  leger: ['mobilite', 'gainage', 'lateral', 'pont'],
};

export type ProfilForce = Pick<Profil, 'lieu' | 'materielMaison' | 'enParallele' | 'sexe' | 'age' | 'poidsKg'>;
/** Où on en est : la semaine du plan, et les max déjà mesurés, par nom d'exercice. */
export type Avancee = { semaine: number; maxis?: Maxis };

const JAMBES = Object.values(MOUVEMENTS).filter((m) => m.ref === 'squat').flatMap((m) => m.variantes.map((v) => v.nom));
export const estJambes = (exercice: string) => JAMBES.includes(exercice);

const butDe = (p: Pick<Profil, 'enParallele'>): But =>
  p.enParallele.includes('Plus de muscle') ? 'muscle' : p.enParallele.includes('Prise de force') ? 'force' : 'equilibre';

export function exercicesPour(seance: SeanceGuidee, profil: ProfilForce, { semaine, maxis = {} }: Avancee = { semaine: 0 }): Exercice[] {
  const maison = profil.lieu === 'Maison';
  const vus = new Set<string>();
  return CONTENU[seance].flatMap((cle, i): Exercice[] => {
    const m = MOUVEMENTS[cle];
    const v = m.variantes.find((x) => !maison || x.materiel.every((y) => profil.materielMaison.includes(y))) ?? m.variantes[m.variantes.length - 1];
    // Sans matériel, deux mouvements peuvent donner le même exercice : une fois suffit.
    if (vus.has(v.nom)) return [];
    vus.add(v.nom);
    if (cle === 'mobilite') return [{ nom: v.nom, series: 1, reps: 1, chargeKg: 0, reposSec: 30 }];
    const jambes = m.ref === 'squat';
    // Le deuxième mouvement principal de la séance passe en accessoire, sauf s'il travaille l'autre moitié du corps.
    const role = cle === 'rdl' && i > 0 ? 'accessoire' : m.role;
    const p = prescrire(role, butDe(profil), semaine, jambes);
    if (v.part === undefined || !m.ref) return [{ nom: v.nom, series: p.series, reps: v.reps ?? p.reps, chargeKg: 0, reposSec: p.reposSec, ...(v.reps ? { reserve: p.reserve } : null) }];
    const connu = maxis[v.nom];
    const chargeKg = Math.max(2.5, chargePour(connu ?? maxDepart(m.ref, profil) * v.part, p.reps, p.reserve, jambes));
    return [{ nom: v.nom, series: p.series, reps: p.reps, chargeKg, reposSec: p.reposSec, reserve: p.reserve, ...(connu === undefined ? { aCaler: true } : null) }];
  });
}

export type SerieFaite = { exercice: string; reps: number; chargeKg: number; cle?: 'squat' | 'couche'; prevu?: SerieMesuree['prevu'] };

/** Les max d'entraînement après une séance de force : ils donnent les charges de la prochaine. */
export function maxisApres(maxis: Maxis, series: SerieFaite[], difficulte: number): Maxis {
  const suite = { ...maxis };
  for (const nom of new Set(series.map((s) => s.exercice))) {
    const mesures = series.flatMap((s) => (s.exercice === nom && s.prevu ? [{ reps: s.reps, chargeKg: s.chargeKg, prevu: s.prevu }] : []));
    const max = maxApresSeance(maxis[nom], mesures, difficulte, estJambes(nom));
    if (max !== undefined) suite[nom] = max;
  }
  return suite;
}

/** Les records affichés (max estimés), et `max` : les max d'entraînement par exercice, qui donnent les charges. */
export type Records = { squat: number; couche: number; max?: Maxis };
/** Un compte d'avant les max par exercice part de ses records. L'ancienne formule voyait un peu trop haut : on en garde 95 %. */
export function maxisDe(r: Records): Maxis {
  const depart: Maxis = {};
  if (r.squat > 0) depart['Squat barre'] = r.squat * 0.95;
  if (r.couche > 0) depart['Développé couché'] = r.couche * 0.95;
  return { ...depart, ...r.max };
}
