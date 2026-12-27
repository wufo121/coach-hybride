import { TEINTES } from '@/constants/couleurs';
import type { Avatar } from '@/core';

// Le dessin de l'avatar, sans React : une pose et des choix donnent une liste de formes, du fond vers l'avant.
// Repère : 100 = une unité du parcours. Les pieds sont en y = 0, le haut est négatif, le milieu du corps en x = 0.

/** Un tracé (rempli `f`, ou au trait `t` d'épaisseur `l`), ou un groupe déplacé (`tr`) et découpé (`coupe`). */
export type Forme = { d: string; f?: string; t?: string; l?: number; o?: number } | { g: Forme[]; tr?: string; coupe?: string };

export type Regard = 'ouvert' | 'ferme' | 'joie' | 'effort';
type Levres = 'normal' | 'rire' | 'effort' | 'souffle';
type Point = readonly [number, number];

/** Un corps en position. Chaque paire va de gauche à droite sur l'image (de profil : du fond vers l'avant). */
export type Pose = {
  hanches: number; epaules: number; tete: Point; penche?: number; // `penche` : le buste, en degrés
  pieds: readonly [readonly [number, number, number], readonly [number, number, number]]; // x, y, rotation
  genoux: readonly [Point, Point]; coudes: readonly [Point, Point]; mains: readonly [Point, Point];
  regard?: Regard; levres?: Levres;
  /** Le bout des jambes, quand le corps n'est pas debout (sinon : juste au-dessus des pieds). */
  chevilles?: readonly [Point, Point];
  /** Vers la droite, de trois quarts : la course. */
  profil?: boolean;
  /** Les bras passent devant la tête. */
  brasDevant?: boolean;
};

const n = (x: number) => Math.round(x * 10) / 10;
const plein = (d: string, f: string, o?: number): Forme => ({ d, f, o });
const trait = (d: string, t: string, l: number, o?: number): Forme => ({ d, t, l, o });
const ovale = (x: number, y: number, rx: number, ry: number) => `M${n(x - rx)} ${n(y)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`;
const rond = (x: number, y: number, r: number) => ovale(x, y, r, r);
const bloc = (x: number, y: number, l: number, h: number, r: number) => {
  const c = Math.min(r, l / 2, h / 2);
  return `M${n(x + c)} ${n(y)}h${n(l - 2 * c)}q${n(c)} 0 ${n(c)} ${n(c)}v${n(h - 2 * c)}q0 ${n(c)} ${n(-c)} ${n(c)}h${n(2 * c - l)}q${n(-c)} 0 ${n(-c)} ${n(-c)}v${n(2 * c - h)}q0 ${n(-c)} ${n(c)} ${n(-c)}Z`;
};
const groupe = (g: Forme[], tr?: string, coupe?: string): Forme => ({ g, tr, coupe });
const place = (x: number, y: number, g: Forme[], rot = 0, k = 1) => groupe(g, `translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${k})`);
/** Le point à la proportion `k` entre a et b. */
const entre = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** Un membre plié : deux segments au coude arrondi. `jusqua` : on s'arrête en route (une manche, un short). */
function membre(a: Point, b: Point, c: Point, jusqua = 2) {
  const p = (q: Point) => `${n(q[0])} ${n(q[1])}`;
  if (jusqua <= 1) return `M${p(a)}L${p(entre(a, b, jusqua))}`;
  return `M${p(a)}L${p(entre(a, b, 0.72))}Q${p(b)} ${p(entre(b, c, Math.min(0.28, jusqua - 1)))}L${p(entre(b, c, jusqua - 1))}`;
}

const BLANC = '#FFFFFF', OMBRE_BLANC = '#D7DBF0', NUIT = '#1C1840', LANGUE = '#FF7F9C', OR = '#FFC928', OR_OMBRE = '#D99A00';
/** La taille de la tête : plus petit = plus athlète, plus grand = plus enfant. */
const TETE = 0.86;
const GABARITS = { fin: { ep: 39, ta: 31, m: 22 }, moyen: { ep: 45, ta: 36, m: 25 }, costaud: { ep: 56, ta: 43, m: 30 } } as const;

/** Un avatar dans une pose. */
export function dessiner(a: Avatar, p: Pose): Forme[] {
  const [peau, peauOmbre] = TEINTES.peau[a.peau];
  const [poil, poilOmbre] = TEINTES.cheveux[a.cheveux];
  const haut = TEINTES.tissu[a.haut_couleur], bas = TEINTES.tissu[a.bas_couleur];
  const { ep, ta, m } = GABARITS[a.corps];
  const profil = !!p.profil;
  const fond = profil ? 0 : -1; // de profil, le premier membre de chaque paire est dans l'ombre

  // --- Les jambes ---
  const jambe = (i: 0 | 1) => {
    const sombre = i === fond;
    const [px, py, rot] = p.pieds[i];
    const hanche: Point = [profil ? (i ? 5 : -3) : (i ? 1 : -1) * (ta * 0.56), p.hanches];
    const cheville: Point = p.chevilles?.[i] ?? [px - (profil ? 6 * Math.cos((rot * Math.PI) / 180) : 0), py - 20];
    const t = (c: readonly [string, string]) => c[sombre ? 1 : 0];
    const f: Forme[] = [trait(membre(hanche, p.genoux[i], cheville), t([peau, peauOmbre]), m)];
    if (a.bas === 'legging') f.push(trait(membre(hanche, p.genoux[i], cheville, 1.72), t(bas), m + 2));
    if (a.bas === 'jogging') f.push(trait(membre(hanche, p.genoux[i], cheville, 1.7), t(bas), m + 9), trait(membre(entre(p.genoux[i], cheville, 0.68), entre(p.genoux[i], cheville, 0.74), entre(p.genoux[i], cheville, 0.82)), bas[1], m + 5));
    if (a.bas === 'cuissard') f.push(trait(membre(hanche, p.genoux[i], cheville, 0.95), t(bas), m + 3), trait(membre(entre(hanche, p.genoux[i], 0.84), entre(hanche, p.genoux[i], 0.88), entre(hanche, p.genoux[i], 0.95)), bas[1], m + 3));
    if (a.bas === 'short') f.push(trait(membre(hanche, p.genoux[i], cheville, 0.72), t(bas), m + 12));
    if (a.bas === 'short' || a.bas === 'cuissard') f.push(trait(membre(cheville, entre(cheville, p.genoux[i], 0.1), entre(cheville, p.genoux[i], 0.16)), sombre ? OMBRE_BLANC : BLANC, m + 1));
    f.push(place(px, py, chaussure(a, profil, sombre), rot, 0.84));
    return groupe(f);
  };

  // --- Le buste, penché autour des hanches ---
  const H = p.hanches, E = p.epaules;
  const [g, d] = profil ? [-ep * 0.72, ep * 0.72] : [-ep, ep];
  const t0 = profil ? ta * 0.8 : ta;
  const contour = `M${n(g + 12)} ${n(E - 9)}Q${n((g + d) / 2)} ${n(E - 15)} ${n(d - 12)} ${n(E - 9)}Q${n(d + 7)} ${n(E - 4)} ${n(d + 4)} ${n(E + 20)}L${n(t0 + 3)} ${n(H - 4)}Q${n(t0 + 3)} ${n(H + 10)} ${n(t0 - 8)} ${n(H + 10)}H${n(-t0 + 8)}Q${n(-t0 - 3)} ${n(H + 10)} ${n(-t0 - 3)} ${n(H - 4)}L${n(g - 4)} ${n(E + 20)}Q${n(g - 7)} ${n(E - 4)} ${n(g + 12)} ${n(E - 9)}Z`;
  const cx = profil ? 8 : 0; // le milieu de la poitrine
  const vetu = a.haut !== 'brassiere';
  const [th, tho] = haut;
  const col = a.haut === 'debardeur' || a.haut === 'brassiere' || a.haut === 'maillot' ? 24 : 15;
  const buste: Forme[] = [
    plein(contour, vetu ? th : peau),
    groupe([
      ...(vetu ? [] : [plein(bloc(-90, E - 30, 180, (H - E) * 0.55 + 30, 0), th), plein(bloc(-90, E + (H - E) * 0.55 - 7, 180, 9, 0), tho), trait(`M${cx} ${n(H - 22)}v7`, peauOmbre, 4)]),
      plein(`M${n(-90)} ${n(H - 8)}Q0 ${n(H + 12)} 90 ${n(H - 30)}V${n(H + 40)}H-90Z`, vetu ? tho : peauOmbre),
      ...(a.haut === 'maillot' ? [plein(`M-80 ${n(E + 34)}L80 ${n(E + 2)}V${n(E + 24)}L-80 ${n(E + 56)}Z`, a.haut_couleur === 'blanc' ? '#FF6B4A' : BLANC), plein(`M-80 ${n(E + 61)}L80 ${n(E + 29)}V${n(E + 35)}L-80 ${n(E + 67)}Z`, a.haut_couleur === 'blanc' ? '#FF6B4A' : BLANC)] : []),
      ...(a.haut === 'sweat' ? [plein(`M${cx - 20} ${n(H - 8)}l6 -20h28l6 20Z`, tho), trait(`M${cx - 8} ${n(E + 6)}v15M${cx + 8} ${n(E + 6)}v12`, BLANC, 3.5)] : []),
      ...(a.haut === 'veste' ? [trait(`M${cx} ${n(E - 20)}V${n(H + 14)}`, tho, 4), plein(bloc(-90, E + 22, 180, 11, 0), a.haut_couleur === 'blanc' ? '#A88BFF' : BLANC), trait(`M${cx} ${n(E - 20)}V${n(H + 14)}`, tho, 3)] : []),
      // La ceinture du bas
      plein(bloc(-90, H + 1, 180, 40, 0), bas[0]), plein(bloc(-90, H + 1, 180, 4, 0), bas[1]),
    ], undefined, contour),
    // Le cou, puis l'encolure
    groupe([plein(ovale(cx, E - 9, col, a.haut === 'tshirt' ? 9 : 15), peauOmbre)], undefined, contour),
    plein(bloc(cx - 13, E - 30, 26, 30, 11), peauOmbre),
    ...(a.haut === 'sweat' ? [trait(`M${cx - 27} ${n(E - 10)}Q${cx} ${n(E + 9)} ${cx + 27} ${n(E - 10)}`, tho, 11)] : []),
    ...(a.haut === 'veste' ? [trait(`M${cx - 18} ${n(E - 14)}Q${cx} ${n(E - 3)} ${cx + 18} ${n(E - 14)}`, th, 12), trait(`M${cx} ${n(E - 12)}v8`, tho, 3)] : []),
    ...(a.accessoire === 'gilet' ? [groupe([plein(`M${cx - 40} ${n(E - 20)}h22l6 ${n((H - E) * 0.8)}h-34Z`, '#FF6B4A'), plein(`M${cx + 40} ${n(E - 20)}h-22l-6 ${n((H - E) * 0.8)}h34Z`, '#FF6B4A'), plein(bloc(cx - 35, E + 14, 17, 28, 6), '#8FD6FF'), plein(bloc(cx + 18, E + 14, 17, 28, 6), '#8FD6FF'), plein(bloc(cx - 32, E + 8, 11, 8, 3), NUIT), plein(bloc(cx + 21, E + 8, 11, 8, 3), NUIT), trait(`M${cx - 15} ${n(E + 22)}h30`, NUIT, 4)], undefined, contour)] : []),
    ...(a.accessoire === 'medaille' ? [trait(`M${cx - 17} ${n(E - 10)}L${cx} ${n(E + 27)}L${cx + 17} ${n(E - 10)}`, '#FF6B4A', 7), plein(rond(cx, E + 36, 14), OR_OMBRE), plein(rond(cx, E + 34, 14), OR), plein(rond(cx, E + 34, 8.5), '#FFE48A')] : []),
    ...(a.accessoire === 'cape' ? [plein(`M${cx - 28} ${n(E - 14)}Q${cx} ${n(E + 12)} ${cx + 28} ${n(E - 14)}L${cx + 22} ${n(E - 22)}Q${cx} ${n(E - 4)} ${cx - 22} ${n(E - 22)}Z`, '#DE4A2C'), plein(rond(cx, E - 1, 7), OR)] : []),
  ];

  // --- Les bras ---
  const bras = (i: 0 | 1) => {
    const sombre = i === fond;
    const epaule: Point = [profil ? (i ? -4 : 20) : (i ? 1 : -1) * (ep - 7), E + 6];
    const mb = m - 3;
    const t = (c: readonly [string, string]) => c[sombre ? 1 : 0];
    const [co, ma] = [p.coudes[i], p.mains[i]];
    const f: Forme[] = [trait(membre(epaule, co, ma), t([peau, peauOmbre]), mb), plein(rond(ma[0], ma[1], mb * 0.6), t([peau, peauOmbre]))];
    if (a.haut === 'tshirt') f.push(trait(membre(epaule, co, ma, 0.62), t(haut), mb + 8));
    if (a.haut === 'maillot') f.push(trait(membre(epaule, co, ma, 0.3), t(haut), mb + 5));
    if (a.haut === 'sweat' || a.haut === 'veste') f.push(trait(membre(epaule, co, ma, 1.66), t(haut), mb + 6), trait(membre(entre(co, ma, 0.66), entre(co, ma, 0.7), entre(co, ma, 0.76)), tho, mb + 5));
    if (a.accessoire === 'montre' && i === 1) f.push(trait(membre(entre(co, ma, 0.62), entre(co, ma, 0.66), entre(co, ma, 0.7)), NUIT, mb + (a.haut === 'sweat' || a.haut === 'veste' ? 8 : 3)), plein(rond(...entre(co, ma, 0.66), 8.5), NUIT), plein(rond(...entre(co, ma, 0.66), 5.5), '#7FF0D0'));
    return groupe(f);
  };

  const cape = a.accessoire === 'cape' ? [
    profil ? plein(`M18 ${n(E - 12)}Q-46 ${n(E + 4)} -128 ${n(H + 6)}Q-104 ${n(H + 22)} -92 ${n(H + 44)}Q-66 ${n(H + 22)} -44 ${n(H + 34)}Q-22 ${n(E + 60)} 10 ${n(E + 20)}Z`, '#DE4A2C')
      : plein(`M${-ep + 4} ${n(E - 10)}H${ep - 4}L${ep + 28} ${n(H + 46)}Q${ep + 6} ${n(H + 36)} ${ep - 16} ${n(H + 48)}Q0 ${n(H + 34)} ${16 - ep} ${n(H + 48)}Q${-ep - 6} ${n(H + 36)} ${-ep - 28} ${n(H + 46)}Z`, '#DE4A2C'),
  ] : [];
  const penche = (f: Forme[]) => groupe(f, p.penche ? `rotate(${p.penche} 0 ${n(H)})` : undefined);
  const [tx, ty] = p.tete;
  const { derriere, devant } = tete(a, p, { peau, peauOmbre, poil, poilOmbre });
  const fermeture = (f: Forme[]) => penche([place(tx, ty, f, 0, TETE)]);

  return profil
    ? [penche(cape), fermeture(derriere), penche([bras(0)]), jambe(0), jambe(1), penche(buste), fermeture(devant), penche([bras(1)])]
    : [penche(cape), fermeture(derriere), jambe(0), jambe(1), ...(p.brasDevant ? [penche(buste), fermeture(devant), bras(0), bras(1)] : [bras(0), bras(1), penche(buste), fermeture(devant)])];
}

function chaussure(a: Avatar, profil: boolean, sombre: boolean): Forme[] {
  const [c, co] = a.chaussures === 'carbone' ? ['#D9F24B', '#FF5FA2'] : TEINTES.tissu[a.chaussures_couleur];
  const semelle = a.chaussures_couleur === 'blanc' && a.chaussures !== 'carbone' ? '#C9D0F2' : BLANC;
  const lacet = a.chaussures_couleur === 'blanc' && a.chaussures !== 'carbone' ? '#97A1C4' : BLANC;
  const haute = a.chaussures === 'montantes';
  const f: Forme[] = profil ? [
    plein(haute ? 'M-30 -52Q-28 -58 -16 -58L4 -58Q8 -38 30 -33Q52 -28 52 -10L52 -6L-34 -6L-32 -30Z' : 'M-31 -34Q-28 -43 -16 -40L6 -42Q12 -33 30 -30Q52 -26 52 -10L52 -6L-35 -6Z', c),
    plein('M-35 -20Q0 -12 52 -18L52 -5L-36 -5Z', co),
    trait('M6 -38L17 -43M15 -31L26 -36', lacet, 5.5), trait('M-20 -18Q-6 -20 -2 -32', lacet, 6),
    plein(bloc(-39, -12, 95, a.chaussures === 'carbone' ? 18 : 15, 7), semelle), plein(bloc(-39, -3, 95, 7, 3.5), a.chaussures === 'carbone' ? '#FF5FA2' : OMBRE_BLANC),
  ] : [
    plein(haute ? 'M-23 -58H23Q26 -40 32 -22Q36 0 0 0Q-36 0 -32 -22Q-26 -40 -23 -58Z' : ovale(0, -21, 32, 23), c),
    groupe([plein(bloc(-40, -18, 80, 30, 0), co), plein(ovale(0, -21, 22, 17), c)], undefined, ovale(0, -21, 32, 23)),
    trait('M-12 -36H12M-10 -28H10', lacet, 5), ...(haute ? [trait('M-13 -45H13', lacet, 5)] : []),
    plein(bloc(-35, -12, 70, 15, 7), semelle), plein(bloc(-35, -4, 70, 7, 3.5), a.chaussures === 'carbone' ? '#FF5FA2' : OMBRE_BLANC),
  ];
  return sombre ? [...f, { d: profil ? 'M-31 -34Q-28 -43 -16 -40L6 -42Q12 -33 30 -30Q56 -26 56 -8L54 4L-37 4L-39 -8Z' : '', f: NUIT, o: 0.22 }] : f;
}

type Tons = { peau: string; peauOmbre: string; poil: string; poilOmbre: string };
const VISAGE = 'M0 -72C46 -72 72 -46 72 -4C72 42 42 70 0 70C-42 70 -72 42 -72 -4C-72 -46 -46 -72 0 -72Z';
/** Le haut du crâne, un peu plus large que le visage : la base des coiffures et des chapeaux. */
const CALOTTE = 'M-77 -4C-80 -52 -48 -82 0 -82C48 -82 80 -52 77 -4';

/** La tête, centrée sur (0, 0). Rayon : 72. `derriere` : ce qui passe dans le dos. */
function tete(a: Avatar, p: Pose, { peau, peauOmbre, poil, poilOmbre }: Tons): { derriere: Forme[]; devant: Forme[] } {
  const dx = p.profil ? 19 : 0; // le visage tourne vers la droite
  const chapeau = a.tete === 'casquette' || a.tete === 'bonnet';
  const [ct, cto] = TEINTES.tissu[a.tete_couleur];
  const regard = p.regard ?? 'ouvert', levres = p.levres ?? 'normal';

  // --- Derrière la tête ---
  const derriere: Forme[] = [];
  const queueX = p.profil ? -1 : 0;
  if (a.coiffure === 'long') derriere.push(plein(p.profil ? 'M-10 -80C-70 -80 -88 -40 -86 10C-85 46 -100 72 -112 88C-78 96 -36 88 -20 62Z' : 'M0 -82C-60 -82 -86 -44 -86 6C-86 46 -92 72 -82 92Q-56 102 -34 86L34 86Q56 102 82 92C92 72 86 46 86 6C86 -44 60 -82 0 -82Z', poilOmbre));
  if (a.coiffure === 'carre') derriere.push(plein('M0 -82C-60 -82 -88 -44 -88 6C-88 36 -90 52 -82 62Q-60 72 -40 62L40 62Q60 72 82 62C90 52 88 36 88 6C88 -44 60 -82 0 -82Z', poilOmbre));
  if (a.coiffure === 'queue') derriere.push(plein(queueX ? 'M-52 -52C-92 -78 -134 -58 -132 -14C-131 14 -146 26 -152 38C-112 44 -84 16 -86 -14Q-84 -30 -56 -24Z' : 'M30 -66C78 -98 116 -66 108 -18C104 10 114 26 120 36C86 42 64 18 70 -10Q72 -36 40 -44Z', poil), plein(rond(queueX ? -62 : 48, queueX ? -42 : -60, 12), '#FF6B4A'));
  if (a.coiffure === 'tresses') derriere.push(...[-1, 1].flatMap((c) => [0, 1, 2, 3].map((i) => plein(ovale(c * (68 + i * 5) - (p.profil ? 14 + i * 6 : 0), 18 + i * 22, 16 - i * 1.5, 14), i % 2 ? poilOmbre : poil))), ...[-1, 1].map((c) => plein(ovale(c * 86 - (p.profil ? 36 : 0), 100, 9, 7), '#FF6B4A')));
  if (a.coiffure === 'afro') derriere.push(plein(chapeau ? 'M-76 -30C-122 -20 -122 44 -78 46H78C122 44 122 -20 76 -30Z' : 'M0 -124C-34 -132 -62 -116 -72 -94C-104 -86 -118 -54 -108 -28C-120 2 -102 34 -74 38H74C102 34 120 2 108 -28C118 -54 104 -86 72 -94C62 -116 34 -132 0 -124Z', poil), plein('M-108 -10C-112 14 -98 36 -74 38H74C98 36 112 14 108 -10C70 14 -70 14 -108 -10Z', poilOmbre));
  if (a.coiffure === 'boucles') derriere.push(...[[-74, -26], [74, -26], [-80, 6], [80, 6], [-70, 32], [70, 32]].map(([x, y]) => plein(rond(x - dx * 0.4, y, 22), poilOmbre)));
  if (a.coiffure === 'chignon' && !chapeau) derriere.push(plein(rond(-dx * 1.6, -94, 31), poilOmbre), plein(rond(-dx * 1.6 - 3, -98, 27), poil), trait(`M${n(-dx * 1.6 - 18)} -104Q${n(-dx * 1.6 - 4)} -122 ${n(-dx * 1.6 + 14)} -108`, poilOmbre, 5));

  // --- Le visage ---
  const oreille = (x: number) => [plein(ovale(x, 4, 14, 18), peau), plein(ovale(x, 5, 7, 10), peauOmbre)];
  const f: Forme[] = [...(p.profil ? [] : [...oreille(-72), ...oreille(72)]), plein(VISAGE, peau), groupe([plein('M-80 36Q0 88 80 30V90H-80Z', peauOmbre), plein(ovale(dx * 0.7, 8, 60, 58), peau)], undefined, VISAGE)];

  if (a.barbe === 'trois_jours') f.push(groupe([plein(`M-80 8Q-58 26 -40 24Q${dx} 14 ${40 + dx} 24Q64 24 80 8V90H-80Z`, poilOmbre, 0.26)], undefined, VISAGE));
  if (a.barbe === 'pleine') f.push(plein(`M-73 -8Q-60 16 -40 20Q${dx} 8 ${40 + dx * 0.6} 20Q62 16 73 -8C76 50 44 88 ${dx * 0.4} 88C-44 88 -76 50 -73 -8Z`, poil), plein(ovale(dx, 41, 26, 16), peau));
  if (a.barbe === 'bouc') f.push(plein(`M${dx - 22} 54Q${dx} 46 ${dx + 22} 54Q${dx + 20} 84 ${dx} 84Q${dx - 20} 84 ${dx - 22} 54Z`, poil));

  f.push(plein(ovale(-46 + dx * 0.9, 25, 13, 8.5), '#FF6F8E', 0.34), ...(p.profil ? [plein(ovale(52 + dx * 0.4, 25, 9, 8), '#FF6F8E', 0.34)] : [plein(ovale(46, 25, 13, 8.5), '#FF6F8E', 0.34)]));
  f.push(...bouche(a, levres, dx));
  if (a.barbe === 'moustache' || a.barbe === 'bouc') f.push(plein(`M${dx} 22Q${dx - 14} 15 ${dx - 30} 34Q${dx - 14} 38 ${dx} 30Q${dx + 14} 38 ${dx + 30} 34Q${dx + 14} 15 ${dx} 22Z`, poil));
  f.push(...yeux(a, regard, dx));
  f.push(trait(p.profil ? `M${dx + 3} 8Q${dx + 15} 13 ${dx + 5} 20` : `M-7 15Q0 21 7 15`, peauOmbre, 6));
  if (p.profil) f.push(...oreille(-46));

  // Les sourcils
  const ls = a.sourcils === 'epais' ? 10 : a.sourcils === 'fins' ? 4.5 : 7;
  const [sg, sd] = [-29 + dx, 29 + dx * 0.9];
  const sourcil = a.cheveux === 'blond' || a.cheveux === 'gris' || a.cheveux === 'rose' || a.cheveux === 'bleu' ? poilOmbre : poil;
  f.push(trait(regard === 'effort' ? `M${sg - 15} -35L${sg + 14} -24M${sd + 15} -35L${sd - 14} -24` : regard === 'joie' ? `M${sg - 14} -36Q${sg} -47 ${sg + 14} -38M${sd - 14} -38Q${sd} -47 ${sd + 14} -36` : `M${sg - 14} -31Q${sg} -39 ${sg + 14} -33M${sd - 14} -33Q${sd} -39 ${sd + 14} -31`, sourcil, ls));

  f.push(...lunettes(a, dx, p));
  f.push(...cheveux(a, chapeau, dx, poil, poilOmbre));

  // --- Sur la tête ---
  if (a.tete === 'bandeau') f.push(groupe([trait(`M-90 -34Q${dx} -58 90 -34`, cto, 23), trait(`M-90 -37Q${dx} -61 90 -37`, ct, 20), trait(`M-90 -37Q${dx} -61 90 -37`, a.tete_couleur === 'blanc' ? '#FF6B4A' : BLANC, 5)], undefined, 'M-79 0C-84 -58 -50 -86 0 -86C50 -86 84 -58 79 0Z'));
  if (a.tete === 'casquette') f.push(plein(`${CALOTTE.replace('-4C', '-30C').replace('77 -4', '77 -30')}Q${dx} -52 -77 -30Z`, ct), plein(`M-77 -30Q${dx} -52 77 -30L78 -22Q${dx} -44 -78 -22Z`, cto), plein(p.profil ? 'M10 -46Q70 -58 116 -30Q122 -20 108 -20Q64 -34 8 -28Z' : 'M-58 -38Q0 -64 58 -38Q72 -22 60 -16Q0 -42 -60 -16Q-72 -22 -58 -38Z', ct), trait(p.profil ? 'M10 -30Q66 -36 110 -21' : 'M-60 -18Q0 -43 60 -18', cto, 6), plein(rond(0, -83, 6), cto));
  if (a.tete === 'visiere') f.push(trait(`M-77 -32Q${dx} -54 77 -32`, ct, 17), plein(p.profil ? 'M10 -50Q70 -60 116 -32Q122 -22 108 -22Q64 -36 8 -32Z' : 'M-58 -42Q0 -66 58 -42Q72 -26 60 -20Q0 -46 -60 -20Q-72 -26 -58 -42Z', ct), trait(p.profil ? 'M10 -34Q66 -38 110 -23' : 'M-60 -22Q0 -47 60 -22', cto, 6));
  if (a.tete === 'bonnet') f.push(plein(rond(0, -98, 19), BLANC), plein(ovale(4, -92, 14, 11), OMBRE_BLANC), plein(`M-78 -30C-80 -66 -46 -90 0 -90C46 -90 80 -66 78 -30Q0 -56 -78 -30Z`, ct), trait('M-40 -72Q-46 -58 -46 -48M0 -82V-54M40 -72Q46 -58 46 -48', cto, 5), trait('M-74 -30Q0 -54 74 -30', cto, 25), trait('M-74 -33Q0 -57 74 -33', a.tete_couleur === 'blanc' ? '#A88BFF' : BLANC, 20));
  if (a.tete === 'laurier') f.push(...[-1, 1].flatMap((c) => [0, 1, 2, 3, 4].map((i) => {
    const angle = 0.12 + i * 0.27;
    return groupe([plein('M0 0Q13 -14 0 -34Q-13 -14 0 0Z', i % 2 ? OR_OMBRE : OR)], `translate(${n(c * 80 * Math.cos(angle))} ${n(-16 - 70 * Math.sin(angle))}) rotate(${n(c * (30 - i * 22))}) scale(1.05)`);
  })));

  if (a.accessoire === 'casque') f.push(trait(`M${p.profil ? -46 : -79} -2C-84 -128 84 -128 ${p.profil ? 30 : 79} ${p.profil ? -84 : -2}`, NUIT, 11), ...(p.profil ? [plein(bloc(-64, -22, 36, 50, 15), '#FF6B4A'), plein(bloc(-56, -14, 20, 34, 10), NUIT)] : [-1, 1].map((c) => plein(bloc(c * 80 - 13, -22, 26, 50, 12), '#FF6B4A'))));
  if (a.accessoire === 'ecouteurs') f.push(...(p.profil ? [-44] : [-70, 70]).flatMap((x) => [plein(rond(x, 4, 8.5), BLANC), plein(bloc(x - 4, 4, 8, 22, 4), BLANC)]));
  return { derriere, devant: f };
}

function yeux(a: Avatar, regard: Regard, dx: number): Forme[] {
  const cotes = [[-29 + dx, 1], [29 + dx * 0.9, dx ? 0.86 : 1]] as const; // de trois quarts, l'œil du fond est plus étroit
  const iris = TEINTES.iris[a.iris];
  const cil = (x: number, k: number, c: number) => (a.yeux === 'cils' ? [trait(`M${n(x + c * 15 * k)} -14l${c * 9} -7M${n(x + c * 18 * k)} -5l${c * 10} -3`, NUIT, 4.5)] : []);
  if (regard === 'ferme') return cotes.flatMap(([x, k], i) => [trait(`M${n(x - 14 * k)} -4Q${x} 8 ${n(x + 14 * k)} -4`, NUIT, 6.5), ...cil(x, k, i ? 1 : -1).slice(0, 0)]);
  if (regard === 'joie') return cotes.flatMap(([x, k], i) => [trait(`M${n(x - 15 * k)} 4Q${x} -20 ${n(x + 15 * k)} 4`, NUIT, 7.5), ...cil(x, k, i ? 1 : -1)]);
  const h = regard === 'effort' ? 14 : a.yeux === 'plisses' ? 15 : 21;
  return cotes.flatMap(([x, k], i) => {
    const px = x + (dx ? 5 : i ? -2 : 2);
    return [
      plein(ovale(x, -3, 17.5 * k, h), BLANC),
      groupe([plein(ovale(px, -1, 12.5 * k, Math.max(13.5, h * 0.72)), iris), plein(ovale(px, 0, 6.8 * k, 8), '#120E26'), plein(rond(px + 4, -7, 4.4), BLANC)], undefined, ovale(x, -3, 17.5 * k, h)),
      ...(a.yeux === 'plisses' || a.yeux === 'cils' ? [trait(`M${n(x - 17 * k)} ${n(-3 - h * 0.35)}Q${x} ${n(-5 - h * 1.15)} ${n(x + 17 * k)} ${n(-3 - h * 0.35)}`, NUIT, 5)] : []),
      ...cil(x, k, i ? 1 : -1),
    ];
  });
}

function bouche(a: Avatar, levres: Levres, dx: number): Forme[] {
  const x = dx * 1.02;
  if (levres === 'effort') return [plein(bloc(x - 18, 33, 36, 18, 8), NUIT), plein(bloc(x - 14, 36.5, 28, 11, 4), BLANC), trait(`M${x - 5} 37V47M${x + 5} 37V47`, NUIT, 2)];
  if (levres === 'souffle') return [plein(ovale(x, 41, 7, 8.5), NUIT)];
  if (levres === 'rire' || a.bouche === 'dents') {
    const [l, h] = levres === 'rire' ? [25, 32] : [20, 21];
    const c = `M${n(x - l)} 31Q${n(x)} 37 ${n(x + l)} 31Q${n(x + l - 1)} ${31 + h} ${n(x)} ${31 + h}Q${n(x - l + 1)} ${31 + h} ${n(x - l)} 31Z`;
    return [plein(c, NUIT), groupe([plein(bloc(x - 26, 28, 52, 14, 3), BLANC), ...(levres === 'rire' ? [plein(ovale(x, 66, 16, 12), LANGUE)] : [])], undefined, c)];
  }
  return [trait(a.bouche === 'coin' ? `M${n(x - 13)} 40Q${n(x + 6)} 47 ${n(x + 19)} 32` : `M${n(x - 16)} 35Q${n(x)} 51 ${n(x + 16)} 35`, NUIT, 6)];
}

function lunettes(a: Avatar, dx: number, p: Pose): Forme[] {
  const [g, d] = [-29 + dx, 29 + dx * 0.9];
  const branches = `M${n(g - 24)} -6L${p.profil ? -46 : -73} -4${p.profil ? '' : `M${n(d + 24)} -6L73 -4`}`;
  if (a.lunettes === 'rondes') return [trait(`${rond(g, -3, 25)}${rond(d, -3, p.profil ? 22 : 25)}`, '#3A2A5C', 5), trait(`M${n(g + 25)} -5Q${n((g + d) / 2)} -11 ${n(d - (p.profil ? 22 : 25))} -5${branches}`, '#3A2A5C', 5)];
  if (a.lunettes === 'carrees') return [trait(`${bloc(g - 25, -24, 49, 42, 11)}${bloc(d - 24, -24, p.profil ? 45 : 49, 42, 11)}`, '#1C1840', 6.5), trait(branches, '#1C1840', 6)];
  if (a.lunettes === 'soleil') return [trait(branches, '#1C1840', 7), plein(`${bloc(g - 27, -25, 54, 41, 17)}${bloc(d - 27, -25, 54, 41, 17)}${bloc(g + 20, -20, d - g - 40, 9, 2)}`, '#1C1840'), trait(`M${n(g - 13)} 2L${n(g + 3)} -15M${n(d - 13)} 2L${n(d + 3)} -15`, '#6A62B8', 6)];
  if (a.lunettes === 'masque') {
    const c = `M${n(g - 34)} -20Q${dx} -34 ${n(d + 34)} -20Q${n(d + 38)} 16 ${n(d + 8)} 19Q${n(dx + 12)} 19 ${dx} 5Q${n(dx - 12)} 19 ${n(g - 8)} 19Q${n(g - 38)} 16 ${n(g - 34)} -20Z`;
    return [trait(branches, BLANC, 9), plein(c, '#FF5FA2'), groupe([plein('M-100 -60H100V-8Q0 -26 -100 -2Z', '#FFB13D'), trait(`M${n(g - 14)} 14L${n(g + 14)} -26M${n(g + 2)} 16L${n(g + 26)} -20`, BLANC, 5, 0.65)], undefined, c), trait(`M${n(g - 34)} -20Q${dx} -34 ${n(d + 34)} -20`, BLANC, 6)];
  }
  return [];
}

/** La partie des cheveux qui passe devant. Sous un chapeau, il ne reste que les pattes. */
function cheveux(a: Avatar, chapeau: boolean, dx: number, poil: string, poilOmbre: string): Forme[] {
  const c = a.coiffure;
  if (c === 'chauve') return [];
  const s = dx * 0.7;
  // Un casque de cheveux : `front` est la ligne au-dessus du visage, de droite à gauche.
  const casque = (front: string, f = poil) => plein(`${CALOTTE}${front}Z`, f);
  const pattes = dx ? 'M-74 -30Q-78 0 -66 12L-52 6Q-58 -14 -50 -32Z' : 'M-76 -30Q-78 -6 -72 10L-60 6Q-62 -14 -56 -32ZM76 -30Q78 -6 72 10L60 6Q62 -14 56 -32Z';
  if (chapeau) return c === 'rase' ? [] : [plein(c === 'long' || c === 'carre' ? (dx ? 'M-76 -30Q-84 20 -78 52L-52 40Q-60 -4 -48 -32Z' : 'M-78 -30Q-86 20 -80 54L-60 40Q-64 -4 -54 -32ZM78 -30Q86 20 80 54L60 40Q64 -4 54 -32Z') : pattes, poil)];
  const reflet = trait(`M-44 -62Q-28 -74 -8 -75`, '#FFFFFF', 6, 0.22);
  switch (c) {
    case 'rase': return [{ ...casque(`Q66 -34 ${n(44 + s)} -44Q${n(s)} -54 ${n(-44 + s * 0.4)} -44Q-66 -34 -77 -4`), o: 0.55 } as Forme];
    case 'degrade': return [plein(pattes, poilOmbre, 0.6), plein(`M-70 -36C-74 -84 -40 -104 4 -102C50 -104 78 -78 70 -36Q${n(40 + s)} -50 ${n(s)} -48Q${n(-40 + s)} -50 -70 -36Z`, poil), trait('M-34 -84Q-10 -94 18 -90', '#FFFFFF', 6, 0.22)];
    case 'court': return [casque(`Q70 -30 ${n(52 + s)} -36Q${n(30 + s)} -48 ${n(6 + s)} -40Q${n(-20 + s)} -52 ${n(-46 + s)} -38Q-68 -30 -77 -4`), reflet];
    case 'meche': return [plein(pattes, poilOmbre), plein(`M-79 -20C-90 -70 -52 -104 -2 -96C36 -112 92 -88 80 -22Q72 -40 58 -44Q${n(28 + s)} -36 ${n(-16 + s)} -58Q${n(-34 + s)} -36 -62 -34Q-72 -30 -79 -20Z`, poil), trait(`M${n(-8 + s)} -62Q22 -48 56 -52`, poilOmbre, 5), trait('M-52 -72Q-32 -88 -6 -86', '#FFFFFF', 6, 0.22)];
    case 'boucles': return [casque(`Q72 -36 40 -46Q0 -56 -40 -46Q-72 -36 -77 -4`), ...[[-64, -44, 23], [-38, -68, 26], [-6, -80, 28], [28, -74, 27], [58, -52, 25], [-30, -46, 19], [2, -54, 20], [34, -46, 18]].map(([x, y, r], i) => plein(rond(x + s * 0.4, y, r), i % 3 === 1 ? poilOmbre : poil)), trait('M-20 -90Q-8 -100 6 -94M-54 -72Q-48 -80 -38 -82', '#FFFFFF', 5, 0.25)];
    case 'afro': return [casque(`Q72 -36 ${n(44 + s)} -44Q${n(s)} -54 ${n(-44 + s)} -44Q-72 -36 -77 -4`), trait('M-62 -84Q-46 -104 -22 -110', '#FFFFFF', 7, 0.18)];
    case 'long': case 'carre': return [plein(dx ? 'M-60 -50Q-86 0 -80 48Q-64 56 -46 44Q-58 0 -40 -40Z' : 'M-60 -50Q-88 -6 -82 46Q-72 56 -60 46Q-68 0 -44 -36ZM60 -50Q88 -6 82 46Q72 56 60 46Q68 0 44 -36Z', poil), casque(`Q64 -22 ${n(-6 + s)} -66Q-58 -30 -77 -4`), reflet];
    case 'queue': case 'chignon': return [casque(`Q70 -34 ${n(38 + s)} -50Q${n(s)} -60 ${n(-38 + s)} -50Q-70 -34 -77 -4`), trait(`M${n(-20 + s)} -58Q-24 -70 -14 -80M${n(18 + s)} -58Q24 -70 14 -80`, poilOmbre, 4), reflet];
    case 'tresses': return [casque(`Q70 -34 ${n(38 + s)} -48L${n(s)} -58L${n(-38 + s)} -48Q-70 -34 -77 -4`), trait(`M${n(s)} -58V-82M-34 -50Q-44 -62 -36 -74M34 -50Q44 -62 36 -74M-58 -36Q-66 -46 -60 -58M58 -36Q66 -46 60 -58`, poilOmbre, 4)];
  }
}
