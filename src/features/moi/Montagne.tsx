import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Stop } from 'react-native-svg';

import { Kilo } from '@/components/ui/Kilo';
import { C, SCENE } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { DIVISIONS, LEGENDE, PALIERS, type Rang } from '@/core';

// Le chemin des rangs, en fractions de la largeur et de la hauteur : 6 paliers, puis Légende au sommet.
const POINTS = [[0.05, 0.88], [0.2, 0.77], [0.35, 0.65], [0.5, 0.53], [0.63, 0.41], [0.75, 0.29], [0.85, 0.15]] as const;
const NOMS = [...PALIERS, LEGENDE];

/** La montagne des rangs : les points d'effort font monter Kilo, et il ne redescend jamais. */
export function Montagne({ rang, largeur: l, hauteur: h }: { rang: Rang; largeur: number; hauteur: number }) {
  const pts = POINTS.map(([x, y]) => [x * l, y * h] as const);
  const [xb, yb] = pts[rang.palier];
  const [xh, yh] = pts[Math.min(rang.palier + 1, pts.length - 1)];
  // Dans un palier : 3 divisions, puis l'avancée vers la suivante.
  const f = rang.division ? ((DIVISIONS as readonly string[]).indexOf(rang.division) + rang.progression) / DIVISIONS.length : 0;
  const kx = xb + (xh - xb) * f;
  const ky = yb + (yh - yb) * f;
  const ligne = (p: (readonly [number, number])[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const [sx, sy] = [0.9 * l, 0.07 * h];

  return (
    <View style={{ width: l, height: h, backgroundColor: C.ciel, overflow: 'hidden' }} accessible accessibilityRole="image" accessibilityLabel={`Montagne des rangs : tu es à ${rang.nom}`}>
      <Svg width={l} height={h} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="pente" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#5E8FA3" /><Stop offset="0.42" stopColor="#4C8A66" /><Stop offset="1" stopColor={SCENE.pente} />
          </LinearGradient>
        </Defs>
        <Path d={`M0 ${h * 0.7} L${l * 0.22} ${h * 0.42} L${l * 0.4} ${h * 0.62} L${l * 0.62} ${h * 0.3} L${l} ${h * 0.6} V${h} H0 Z`} fill={SCENE.montLoin} />
        <G fill={C.blanc} opacity={0.9}>
          <Ellipse cx={l * 0.52} cy={h * 0.14} rx={30} ry={10} /><Circle cx={l * 0.5} cy={h * 0.11} r={12} />
        </G>
        <Path d={`${ligne([[0, h * 0.92], ...pts, [sx, sy], [l, h * 0.2]])} V${h} H0 Z`} fill="url(#pente)" />
        <Path d={`M${sx} ${sy} L${l} ${h * 0.2} V${h} H${l * 0.8} L${l * 0.94} ${h * 0.4} Z`} fill={SCENE.penteOmbre} opacity={0.45} />
        <Path d={`M${pts[5][0]} ${pts[5][1]} L${pts[6][0]} ${pts[6][1]} L${sx} ${sy} L${l} ${h * 0.2} V${h * 0.37} L${l * 0.955} ${h * 0.31} L${l * 0.905} ${h * 0.38} L${l * 0.85} ${h * 0.3} L${l * 0.8} ${h * 0.35} Z`} fill={SCENE.neige} />
        <Path d={`M${sx} ${sy} L${l} ${h * 0.2} V${h * 0.37} L${l * 0.955} ${h * 0.31} Z`} fill={SCENE.neigeOmbre} />
        {[[0.42, 0.86, 1], [0.56, 0.78, 0.8], [0.72, 0.84, 1.1], [0.86, 0.74, 0.8], [0.66, 0.68, 0.6]].map(([x, y, k], i) => (
          <G key={i} transform={`translate(${x * l} ${y * h}) scale(${k})`}><Path d="M0 -40 L14 -14 H7 L17 4 H-17 L-7 -14 H-14 Z" fill="#1F5F3D" /><Path d="M0 -40 L-14 -14 H-7 L-17 4 H0 Z" fill="#3C8F5E" /></G>
        ))}
        <Path d={ligne([...pts])} stroke={C.foret} strokeWidth={4} strokeDasharray="1 10" strokeLinecap="round" fill="none" />
        <Path d={ligne([...pts.slice(0, rang.palier + 1), [kx, ky]])} stroke={C.blanc} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {pts.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={7} fill={i <= rang.palier ? C.foret : C.blanc} stroke={i <= rang.palier ? C.blanc : C.foret} strokeWidth={2.5} />)}
      </Svg>
      {/* Les noms, sur la pente (Kilo est côté ciel) ; Légende, trop près du bord, passe à gauche. */}
      {pts.map(([x, y], i) => i < 6
        ? <Text key={i} style={[s.nom, { left: x + 12, top: y + 5, color: i === 5 ? C.foret : C.blanc }]}>{NOMS[i]}</Text>
        : <Text key={i} style={[s.nom, { right: l - x + 13, top: y - 12, color: C.foret }]}>{NOMS[i]}</Text>)}
      <View style={{ position: 'absolute', left: kx - 62, top: ky - 66 }}><Kilo taille={76} humeur="content" /></View>
    </View>
  );
}

const s = StyleSheet.create({ nom: { position: 'absolute', fontFamily: P.gras, fontSize: 14, lineHeight: 18 } });
