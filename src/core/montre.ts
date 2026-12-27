import { ajusterExercices, ajusterSeance, type Format } from './aleas';
import { estGuidee, exercicesPour } from './exercices';
import { seanceHyrox, texteCharge, type PasHyrox } from './hyrox';
import { SEANCES } from './seances';
import type { IdSeance, Profil } from './types';

// La séance pour la montre : une suite d'étapes structurées (échauffement, fractions, récup…),
// puis encodée en fichier .FIT, le format d'entraînement des montres Garmin.
// Référence : FIT SDK de Garmin (messages file_id, workout, workout_step).

export type Intensite = 'echauffement' | 'effort' | 'recup' | 'retour' | 'repos';
export type Duree = { sec: number } | { metres: number } | { reps: number } | 'ouvert';
export type Pas = { nom: string; intensite: Intensite; duree: Duree; zone?: 1 | 2 | 3 | 4 | 5 };
export type BlocMontre = Pas | { fois: number; pas: Pas[] };
export type Entrainement = { nom: string; sport: 'course' | 'force'; blocs: BlocMontre[] };

const min = (m: number) => ({ sec: Math.max(1, Math.round(m)) * 60 });
const INTENSITE_HYROX: Record<PasHyrox['type'], Intensite> = { echauffement: 'echauffement', course: 'effort', atelier: 'effort', retour: 'retour' };
const estRepetition = (b: BlocMontre): b is { fois: number; pas: Pas[] } => 'fois' in b;

/** Construit la séance structurée, avec le même format que l'app (version courte, reprise). */
export function entrainementPour(id: IdSeance, profil: Pick<Profil, 'lieu' | 'materielMaison' | 'enParallele' | 'sexe'>, format: Format = 'normal'): Entrainement {
  const base = SEANCES[id];
  const seance = ajusterSeance(base, format);
  const r = seance.dureeMin / base.dureeMin; // < 1 en version courte ou en reprise
  // Nom court pour l'écran de la montre (32 caractères au plus).
  const nom = format === 'courte' ? `Court · ${base.nom}` : base.nom;
  const fois = (n: number) => Math.max(2, Math.round(n * r));
  const ech = (m: number) => ({ nom: 'Échauffement', intensite: 'echauffement' as const, duree: min(m * Math.max(r, 0.6)), zone: 2 as const });
  const retour = (m: number) => ({ nom: 'Retour au calme', intensite: 'retour' as const, duree: min(m * Math.max(r, 0.6)), zone: 1 as const });

  if (estGuidee(id)) {
    const blocs = ajusterExercices(exercicesPour(id, profil), format).map((e): BlocMontre => ({
      fois: e.series,
      pas: [
        ...(e.dureeSec
          ? (e.parCote ? [' gauche', ' droite'] : ['']).map((cote): Pas => ({ nom: `${e.nom}${cote}`, intensite: 'effort', duree: { sec: e.dureeSec! } }))
          : [{ nom: `${e.nom}${e.chargeKg ? ` ${String(e.chargeKg).replace('.', ',')} kg` : ''}`, intensite: 'effort' as const, duree: { reps: e.reps } }]),
        { nom: 'Repos', intensite: 'repos', duree: { sec: e.reposSec } },
      ],
    }));
    return { nom, sport: 'force', blocs };
  }

  switch (id) {
    case 'frac':
      return { nom, sport: 'course', blocs: [ech(15), { fois: fois(5), pas: [
        { nom: '1 000 m vite', intensite: 'effort', duree: { metres: 1000 }, zone: 4 },
        { nom: 'Récup trot', intensite: 'recup', duree: { sec: 120 }, zone: 1 },
      ] }, retour(10)] };
    case 'cotes':
      return { nom, sport: 'course', blocs: [ech(15), { fois: fois(8), pas: [
        { nom: 'Montée', intensite: 'effort', duree: { sec: 120 }, zone: 4 },
        { nom: 'Descente en trottinant', intensite: 'recup', duree: { sec: 120 }, zone: 1 },
      ] }, retour(10)] };
    case 'tempo':
      return { nom, sport: 'course', blocs: [ech(12), { fois: fois(3), pas: [
        { nom: 'Tempo', intensite: 'effort', duree: { sec: 600 }, zone: 3 },
        { nom: 'Récup', intensite: 'recup', duree: { sec: 180 }, zone: 1 },
      ] }, retour(5)] };
    case 'hyrox':
      return { nom, sport: 'force', blocs: seanceHyrox(profil, format).map((p) => ({
        nom: `${p.nom}${p.chargeKg ? ` ${texteCharge(p)}` : ''}`, intensite: INTENSITE_HYROX[p.type], duree: p.quantite,
      })) };
    default: {
      // Footing continu : endurance, sortie longue, rando-course, récupération.
      const zone = seance.zone === 1 ? 1 : 2;
      return { nom, sport: 'course', blocs: [{ nom: seance.nom, intensite: 'effort', duree: min(seance.dureeMin), zone }] };
    }
  }
}

/** La séance en lignes lisibles, pour l'écran « Envoyer sur ma montre ». */
export function lignesMontre(e: Entrainement): string[] {
  const duree = (d: Duree) => d === 'ouvert' ? 'à ton rythme' : 'sec' in d ? (d.sec >= 60 ? `${Math.round(d.sec / 60)} min` : `${d.sec} s`) : 'metres' in d ? `${String(d.metres).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} m` : `${d.reps} reps`;
  const pas = (p: Pas) => `${p.nom} · ${duree(p.duree)}${p.zone ? ` · zone ${p.zone}` : ''}`;
  return e.blocs.map((b) => (estRepetition(b) ? `${b.fois} × ( ${b.pas.map(pas).join('  /  ')} )` : pas(b)));
}

// ---------- Encodage .FIT ----------

const TABLE_CRC = [0x0000, 0xcc01, 0xd801, 0x1400, 0xf001, 0x3c00, 0x2800, 0xe401, 0xa001, 0x6c00, 0x7800, 0xb401, 0x5000, 0x9c01, 0x8801, 0x4400];

/** CRC-16 du format FIT. */
export function crcFit(octets: Uint8Array, depart = 0): number {
  let crc = depart;
  for (const o of octets) {
    let t = TABLE_CRC[crc & 0xf];
    crc = ((crc >> 4) & 0x0fff) ^ t ^ TABLE_CRC[o & 0xf];
    t = TABLE_CRC[crc & 0xf];
    crc = ((crc >> 4) & 0x0fff) ^ t ^ TABLE_CRC[(o >> 4) & 0xf];
  }
  return crc;
}

// Types de base FIT : [code, taille].
const ENUM = [0x00, 1] as const;
const UINT16 = [0x84, 2] as const;
const UINT32 = [0x86, 4] as const;
const UINT32Z = [0x8c, 4] as const;
const TEXTE = 32; // octets réservés aux noms
const STRING = [0x07, TEXTE] as const;

type Champ = { num: number; type: readonly [number, number] };

class Ecrivain {
  octets: number[] = [];
  u8(v: number) { this.octets.push(v & 0xff); }
  u16(v: number) { this.u8(v); this.u8(v >> 8); }
  u32(v: number) { this.u16(v & 0xffff); this.u16((v >>> 16) & 0xffff); }
  texte(s: string, taille: number) {
    const b = new TextEncoder().encode(s);
    // On coupe sans casser un caractère accentué, et on garde le zéro final.
    let n = Math.min(b.length, taille - 1);
    while (n > 0 && (b[n] & 0xc0) === 0x80) n--;
    for (let i = 0; i < taille; i++) this.u8(i < n ? b[i] : 0);
  }
  definition(local: number, global: number, champs: Champ[]) {
    this.u8(0x40 | local); this.u8(0); this.u8(0); this.u16(global); this.u8(champs.length);
    for (const c of champs) { this.u8(c.num); this.u8(c.type[1]); this.u8(c.type[0]); }
  }
}

const INTENSITE: Record<Intensite, number> = { effort: 0, repos: 1, echauffement: 2, retour: 3, recup: 4 };
const EPOQUE_FIT = 631065600; // 31/12/1989 en secondes Unix

/** Encode la séance en fichier .FIT (type « workout ») à copier sur une montre Garmin. */
export function encoderFit(e: Entrainement, maintenant: Date = new Date()): Uint8Array {
  const w = new Ecrivain();

  // file_id : c'est un entraînement.
  w.definition(0, 0, [{ num: 0, type: ENUM }, { num: 1, type: UINT16 }, { num: 2, type: UINT16 }, { num: 3, type: UINT32Z }, { num: 4, type: UINT32 }]);
  w.u8(0); w.u8(5); w.u16(255); w.u16(0); w.u32(1); w.u32(Math.floor(maintenant.getTime() / 1000) - EPOQUE_FIT);

  // Les étapes à plat : une répétition se place après ses étapes et renvoie à la première.
  type Ligne = { pas: Pas } | { retourA: number; fois: number };
  const lignes: Ligne[] = [];
  for (const b of e.blocs) {
    if (estRepetition(b)) {
      const debut = lignes.length;
      for (const p of b.pas) lignes.push({ pas: p });
      lignes.push({ retourA: debut, fois: b.fois });
    } else lignes.push({ pas: b });
  }

  // workout : sport, nombre d'étapes, nom.
  w.definition(1, 26, [{ num: 4, type: ENUM }, { num: 11, type: ENUM }, { num: 6, type: UINT16 }, { num: 8, type: STRING }]);
  w.u8(1);
  w.u8(e.sport === 'course' ? 1 : 10); // 1 = course, 10 = entraînement
  w.u8(e.sport === 'course' ? 0 : 20); // sous-sport : 20 = musculation
  w.u16(lignes.length);
  w.texte(e.nom, TEXTE);

  // workout_step
  w.definition(2, 27, [
    { num: 254, type: UINT16 }, { num: 0, type: STRING }, { num: 1, type: ENUM }, { num: 2, type: UINT32 },
    { num: 3, type: ENUM }, { num: 4, type: UINT32 }, { num: 7, type: ENUM },
  ]);
  lignes.forEach((l, i) => {
    w.u8(2);
    w.u16(i);
    if ('retourA' in l) {
      // Répéter : durée = « jusqu'à N répétitions », valeur = étape de départ.
      w.texte('', TEXTE); w.u8(6); w.u32(l.retourA); w.u8(0xff); w.u32(l.fois); w.u8(0xff);
      return;
    }
    const { pas } = l;
    w.texte(pas.nom, TEXTE);
    const d = pas.duree;
    if (d === 'ouvert') { w.u8(5); w.u32(0); } // ouvert : bouton tour
    else if ('sec' in d) { w.u8(0); w.u32(d.sec * 1000); } // temps, en millisecondes
    else if ('metres' in d) { w.u8(1); w.u32(d.metres * 100); } // distance, en centimètres
    else { w.u8(29); w.u32(d.reps); } // répétitions
    if (pas.zone) { w.u8(1); w.u32(pas.zone); } // cible : zone de fréquence cardiaque
    else { w.u8(2); w.u32(0); } // cible libre
    w.u8(INTENSITE[pas.intensite]);
  });

  // En-tête (14 octets) + données + CRC final.
  const donnees = Uint8Array.from(w.octets);
  const tete = new Uint8Array(14);
  const vue = new DataView(tete.buffer);
  tete[0] = 14; tete[1] = 0x20; vue.setUint16(2, 2132, true); vue.setUint32(4, donnees.length, true);
  tete.set([0x2e, 0x46, 0x49, 0x54], 8); // « .FIT »
  vue.setUint16(12, crcFit(tete.subarray(0, 12)), true);
  const fichier = new Uint8Array(14 + donnees.length + 2);
  fichier.set(tete); fichier.set(donnees, 14);
  new DataView(fichier.buffer).setUint16(14 + donnees.length, crcFit(fichier.subarray(0, 14 + donnees.length)), true);
  return fichier;
}

/** Nom du fichier : « coach-hybride-fractionne.fit ». */
export const nomFichierFit = (e: Entrainement) =>
  `coach-hybride-${e.nom.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}.fit`;
