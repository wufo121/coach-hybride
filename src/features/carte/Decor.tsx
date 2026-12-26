import { memo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { CARTE } from '@/constants/couleurs';

import { Flamme, Flocons, NuageVolant, Reflets } from './Animations';
import { cheminX, PAS } from './geometrie';

// Le décor de chaque semaine, en « 2,5D » : chaque objet a une face claire (côté soleil, à gauche),
// une face sombre et une ombre au sol. Pour ajouter un biome : un sol dans SOLS et un cas dans `choisir`.

export const SOLS = ['#CFE39A', '#8FC97F', '#A9DCC2', '#DCC9A0', '#CBC6DE', '#F2F6FB'];

/** Générateur pseudo-aléatoire : la même zone donne toujours le même décor. */
function hasard(graine: number) {
  let a = graine;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- Les objets. Chacun est dessiné autour de (0, 0) = son pied, vers le haut. ---

const Ombre = ({ rx, ry = rx * 0.32 }: { rx: number; ry?: number }) => <Ellipse cx={0} cy={0} rx={rx} ry={ry} fill={CARTE.ombre} />;

function Sapin({ clair = '#4FA36B', sombre = '#2E7D4F', neige = false }) {
  const etages = [[-30, -6, 19], [-43, -19, 15], [-56, -32, 10]];
  return (
    <G>
      <Ombre rx={20} />
      <Rect x={-3} y={-9} width={6} height={9} fill="#6B4A2E" />
      {etages.map(([haut, bas, d], i) => (
        <G key={i}>
          <Path d={`M0 ${haut} L${-d} ${bas} Q0 ${bas + 4} 0 ${bas + 3} Z`} fill={clair} />
          <Path d={`M0 ${haut} L${d} ${bas} Q0 ${bas + 4} 0 ${bas + 3} Z`} fill={sombre} />
          {neige ? <Path d={`M0 ${haut} L${-d * 0.55} ${haut + (bas - haut) * 0.55} L${-d * 0.15} ${haut + (bas - haut) * 0.42} L${d * 0.2} ${haut + (bas - haut) * 0.52} L${d * 0.5} ${haut + (bas - haut) * 0.5} Z`} fill="#FFFFFF" /> : null}
        </G>
      ))}
    </G>
  );
}

const Feuillu = ({ teinte = '#3F8A52', clair = '#62B06F' }) => (
  <G>
    <Ombre rx={18} />
    <Path d="M-3 0 L-2 -20 L2 -20 L3 0 Z" fill="#7A5536" />
    <Circle cx={0} cy={-30} r={17} fill={teinte} />
    <Circle cx={-4} cy={-34} r={12} fill={clair} />
    <Circle cx={-8} cy={-39} r={4} fill="#8FD08F" />
  </G>
);

const Buisson = () => (
  <G>
    <Ombre rx={16} />
    <Circle cx={-7} cy={-8} r={9} fill="#3F8A52" />
    <Circle cx={7} cy={-8} r={9} fill="#357A47" />
    <Circle cx={0} cy={-14} r={10} fill="#4E9E5F" />
    <Circle cx={-3} cy={-17} r={4} fill="#73BE7C" />
  </G>
);

const Rocher = ({ clair = '#B5ADA1', sombre = '#837A6F' }) => (
  <G>
    <Ombre rx={20} />
    <Path d="M-19 0 L-15 -12 L-4 -19 L10 -17 L19 -6 L17 0 Z" fill={sombre} />
    <Path d="M-15 -12 L-4 -19 L10 -17 L5 -9 L-9 -8 Z" fill={clair} />
  </G>
);

function Montagne({ neige = true, roche = '#8E9BB3', ombre = '#68748C' }) {
  return (
    <G>
      <Ellipse cx={4} cy={0} rx={56} ry={10} fill={CARTE.ombre} />
      <Path d="M0 -84 L-54 0 L6 0 Z" fill={roche} />
      <Path d="M0 -84 L54 0 L6 0 Z" fill={ombre} />
      {neige ? (
        <>
          <Path d="M0 -84 L-18 -56 L-9 -60 L-3 -51 L2 -55 L2 -84 Z" fill="#FFFFFF" />
          <Path d="M0 -84 L2 -55 L8 -59 L19 -56 Z" fill="#D9E2EF" />
        </>
      ) : null}
    </G>
  );
}

const Tente = ({ couleur, sombre }: { couleur: string; sombre: string }) => (
  <G>
    <Ombre rx={30} />
    <Path d="M0 -38 L-28 0 L0 0 Z" fill={couleur} />
    <Path d="M0 -38 L28 0 L0 0 Z" fill={sombre} />
    <Path d="M0 -22 L-8 0 L8 0 Z" fill="#2A2118" />
    <Path d="M0 -38 L0 -48 L9 -44 L0 -41" fill="#F0443A" stroke="#5B4636" strokeWidth={1.2} />
  </G>
);

const FeuDeCamp = () => (
  <G>
    <Ombre rx={20} />
    {[-14, -7, 0, 7, 14].map((dx, i) => <Ellipse key={i} cx={dx} cy={-2 + (i % 2) * -1} rx={4.5} ry={3.5} fill={i % 2 ? '#9A9389' : '#B5ADA1'} />)}
    <Rect x={-13} y={-8} width={26} height={5} rx={2.5} fill="#7A5536" transform="rotate(-18)" />
    <Rect x={-13} y={-8} width={26} height={5} rx={2.5} fill="#5E3F27" transform="rotate(18)" />
  </G>
);

function Lac({ l }: { l: number }) {
  const ry = l * 0.32;
  return (
    <G>
      <Ellipse cx={0} cy={-ry} rx={l / 2 + 6} ry={ry + 6} fill="#EADFB8" />
      <Ellipse cx={0} cy={-ry + 2} rx={l / 2} ry={ry} fill="#2F86C2" />
      <Ellipse cx={-4} cy={-ry - 3} rx={l / 2 - 8} ry={ry - 7} fill="#4FA9DE" />
      <Ellipse cx={-l * 0.18} cy={-ry * 1.45} rx={l * 0.14} ry={ry * 0.18} fill="#8CCDF1" />
      <Ellipse cx={l * 0.22} cy={-ry * 0.6} rx={7} ry={3.5} fill="#5DAE5F" />
      <Ellipse cx={l * 0.3} cy={-ry * 0.85} rx={5} ry={2.5} fill="#4E9E5F" />
    </G>
  );
}

const Roseaux = () => (
  <G>
    {[-6, -1, 4, 8].map((dx, i) => (
      <G key={i}>
        <Path d={`M${dx} 0 L${dx + (i - 1.5)} ${-16 - (i % 2) * 6}`} stroke="#4E8A45" strokeWidth={2} strokeLinecap="round" />
        <Ellipse cx={dx + (i - 1.5)} cy={-17 - (i % 2) * 6} rx={2} ry={4} fill="#7A5536" />
      </G>
    ))}
  </G>
);

const Champignon = () => (
  <G>
    <Ombre rx={9} />
    <Rect x={-3} y={-9} width={6} height={9} rx={2} fill="#F3F1EC" />
    <Path d="M-10 -8 Q0 -22 10 -8 Z" fill="#E2483D" />
    <Circle cx={-4} cy={-12} r={1.8} fill="#FFFFFF" />
    <Circle cx={3} cy={-14} r={1.5} fill="#FFFFFF" />
  </G>
);

const Bonhomme = () => (
  <G>
    <Ombre rx={14} />
    <Circle cx={0} cy={-11} r={11} fill="#FFFFFF" />
    <Circle cx={0} cy={-28} r={8} fill="#FFFFFF" />
    <Circle cx={3} cy={-9} r={11} fill="#E3EAF3" opacity={0.6} />
    <Circle cx={-3} cy={-30} r={1.4} fill="#0E0F12" />
    <Circle cx={3} cy={-30} r={1.4} fill="#0E0F12" />
    <Path d="M0 -27 L8 -26 L0 -25 Z" fill="#FF7A1A" />
    <Rect x={-8} y={-22} width={16} height={4} rx={2} fill="#4353FF" />
  </G>
);

const Glace = () => (
  <G>
    <Ombre rx={18} />
    <Path d="M-16 0 L-10 -20 L2 -26 L14 -14 L16 0 Z" fill="#9FD3EE" />
    <Path d="M-10 -20 L2 -26 L4 -12 L-6 -8 Z" fill="#D7F0FB" />
  </G>
);

// Petits détails au sol, sans ombre : touffes d'herbe, fleurs, cailloux, étincelles de neige.
const Touffe = ({ c }: { c: string }) => <Path d="M-5 0 L-3 -6 M0 0 L0 -8 M5 0 L3 -6" stroke={c} strokeWidth={1.8} strokeLinecap="round" />;
const Fleur = ({ c }: { c: string }) => (
  <G>
    <Path d="M0 0 L0 -6" stroke="#3F8A52" strokeWidth={1.5} />
    <Circle cx={0} cy={-7} r={3} fill={c} />
    <Circle cx={0} cy={-7} r={1.1} fill="#FFD23F" />
  </G>
);
const Caillou = () => <Ellipse cx={0} cy={-2} rx={4} ry={2.5} fill="#9A9389" />;

type Objet = { noeud: ReactNode; demi: number; anime?: 'flamme' | 'lac'; l?: number };

/** Le gros objet à poser selon le biome. */
function choisir(biome: number, r: () => number): Objet {
  const p = r();
  switch (biome) {
    case 0: return p > 0.86 ? { noeud: <Tente couleur={r() > 0.5 ? '#4353FF' : '#F3F1EC'} sombre={r() > 0.5 ? '#2632B8' : '#C9C5BC'} />, demi: 30 }
      : p > 0.5 ? { noeud: <Feuillu />, demi: 18 } : { noeud: <Buisson />, demi: 16 };
    case 1: return p > 0.18 ? { noeud: <Sapin />, demi: 19 } : p > 0.08 ? { noeud: <Champignon />, demi: 10 } : { noeud: <Buisson />, demi: 16 };
    case 2: return p > 0.55 ? { noeud: <Sapin clair="#5AAE7A" sombre="#357F57" />, demi: 19 } : p > 0.3 ? { noeud: <Roseaux />, demi: 10 } : { noeud: <Feuillu teinte="#3C8C6A" clair="#5DB58A" />, demi: 18 };
    case 3: return p > 0.35 ? { noeud: <Rocher />, demi: 20 } : p > 0.15 ? { noeud: <Sapin clair="#7FA85E" sombre="#557A3E" />, demi: 19 } : { noeud: <Montagne neige={false} roche="#C2A574" ombre="#9C7F52" />, demi: 54 };
    case 4: return p > 0.72 ? { noeud: <Montagne />, demi: 54 } : p > 0.35 ? { noeud: <Rocher clair="#B9B3CC" sombre="#857E9C" />, demi: 20 } : { noeud: <Sapin clair="#6E9C86" sombre="#476F5D" neige />, demi: 19 };
    default: return p > 0.8 ? { noeud: <Montagne roche="#C9D3E3" ombre="#9DAAC0" />, demi: 54 } : p > 0.25 ? { noeud: <Sapin clair="#5E9C7A" sombre="#3D7358" neige />, demi: 19 } : p > 0.12 ? { noeud: <Glace />, demi: 18 } : { noeud: <Bonhomme />, demi: 14 };
  }
}

function detail(biome: number, r: () => number): ReactNode {
  const p = r();
  if (biome === 0) return p > 0.55 ? <Fleur c={['#F3F1EC', '#FF8FB1', '#B48CFF'][Math.floor(r() * 3)]} /> : <Touffe c="#8DB85A" />;
  if (biome === 1) return p > 0.8 ? <Fleur c="#FFFFFF" /> : <Touffe c="#5FA055" />;
  if (biome === 2) return p > 0.7 ? <Fleur c="#7CC4EE" /> : <Touffe c="#6FB58E" />;
  if (biome === 3) return p > 0.5 ? <Caillou /> : <Touffe c="#B39A63" />;
  if (biome === 4) return p > 0.5 ? <Caillou /> : <Touffe c="#9C95B5" />;
  return <Circle cx={0} cy={-2} r={1.6} fill="#FFFFFF" />;
}

type Props = {
  semaine: number;
  /** Cases de la semaine : elles donnent la hauteur du décor. */
  cases: number;
  /** Le paysage de cette semaine et celui de la suivante (indices dans PAYSAGES et SOLS). */
  biome: number;
  biomeSuivant: number;
  largeur: number;
  /** Où est le refuge, en haut de la semaine : on n'y pose rien. */
  xRefuge: number;
};

/** Le décor d'une semaine. Le couloir du chemin reste libre. */
export const Decor = memo(function Decor({ semaine, cases, biome, biomeSuivant, largeur, xRefuge }: Props) {
  const hauteur = cases * PAS;
  const suivant = SOLS[biomeSuivant];
  const r = hasard(semaine * 977 + 13);
  // dy = distance depuis le haut du décor ; le haut est une demi-case après la dernière case de la semaine.
  const xChemin = (dy: number) => cheminX((semaine + 1) * cases - 0.5 - dy / PAS, largeur);
  const libre = (px: number, py: number, demi: number) =>
    Math.abs(px - xChemin(py)) > 50 + demi && Math.abs(px - xChemin(py - 30)) > 50 + demi && !(py < 135 && Math.abs(px - xRefuge) < 58 + demi);

  const poses: (Objet & { x: number; y: number })[] = [];
  // Un lac dans le biome du lac, un feu de camp au camp de base : ils ont leur place réservée.
  if (biome === 2) {
    for (let essai = 0; essai < 40; essai++) {
      const l = 110 + r() * 40;
      const px = l / 2 + 8 + r() * (largeur - l - 16);
      const py = 70 + r() * Math.max(0, hauteur - 100);
      if (libre(px, py, l / 2) && libre(px, py - l * 0.3, l / 2)) { poses.push({ noeud: <Lac l={l} />, demi: l / 2, x: px, y: py, anime: 'lac', l }); break; }
    }
  }
  if (biome === 0) {
    for (let essai = 0; essai < 40; essai++) {
      const px = 30 + r() * (largeur - 60);
      const py = 60 + r() * (hauteur - 100);
      if (libre(px, py, 20)) { poses.push({ noeud: <FeuDeCamp />, demi: 22, x: px, y: py, anime: 'flamme' }); break; }
    }
  }
  for (let essai = 0; essai < 220 && poses.length < cases * 5; essai++) {
    const objet = choisir(biome, r);
    const px = objet.demi + 4 + r() * (largeur - 2 * objet.demi - 8);
    const py = 2 * objet.demi + 20 + r() * (hauteur - 2 * objet.demi - 20); // assez bas pour ne pas couper le haut d'une montagne
    if (!libre(px, py, objet.demi)) continue;
    if (poses.some((p) => Math.abs(p.x - px) < p.demi + objet.demi && Math.abs(p.y - py) < 44 + (p.l ? p.l * 0.35 : 0))) continue;
    poses.push({ ...objet, x: px, y: py });
  }
  const details: { x: number; y: number; noeud: ReactNode }[] = [];
  for (let essai = 0; essai < 120 && details.length < cases * 9; essai++) {
    const px = 8 + r() * (largeur - 16);
    const py = 8 + r() * (hauteur - 8);
    if (libre(px, py, -18)) details.push({ x: px, y: py, noeud: detail(biome, r) });
  }
  // Bosses du terrain : de grandes taches plus claires et plus sombres donnent du relief au sol.
  const bosses = Array.from({ length: cases + 1 }, () => ({ x: r() * largeur, y: r() * hauteur, rx: 70 + r() * 90, clair: r() > 0.5 }));
  const id = `sol${semaine}`;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={largeur} height={hauteur}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={suivant} />
            <Stop offset="0.16" stopColor={SOLS[biome]} />
            <Stop offset="1" stopColor={SOLS[biome]} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={largeur} height={hauteur} fill={`url(#${id})`} />
        {bosses.map((b, i) => <Ellipse key={i} cx={b.x} cy={b.y} rx={b.rx} ry={b.rx * 0.45} fill={b.clair ? '#FFFFFF' : '#000000'} opacity={b.clair ? 0.13 : 0.05} />)}
        {details.map((d, i) => <G key={`d${i}`} transform={`translate(${d.x} ${d.y})`}>{d.noeud}</G>)}
        {/* Du haut vers le bas : ce qui est plus bas passe devant. */}
        {[...poses].sort((a, b) => a.y - b.y).map((p, i) => <G key={i} transform={`translate(${p.x} ${p.y})`}>{p.noeud}</G>)}
      </Svg>
      {poses.map((p, i) => p.anime === 'flamme' ? <Flamme key={`a${i}`} x={p.x} y={p.y - 5} />
        : p.anime === 'lac' ? <Reflets key={`a${i}`} x={p.x} y={p.y - p.l! * 0.42} largeur={p.l! * 0.8} /> : null)}
      {biome >= 4 ? <Flocons largeur={largeur} hauteur={hauteur} nombre={biome === 5 ? 12 : 6} graine={semaine} /> : null}
      <NuageVolant largeur={largeur} y={40 + (semaine % 3) * 90} duree={26000 + (semaine % 4) * 5000} delai={(semaine % 5) * 3000} />
    </View>
  );
});
