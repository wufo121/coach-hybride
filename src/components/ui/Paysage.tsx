import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { C, SCENE } from '@/constants/couleurs';

/** Le fond des scènes : ciel, soleil, nuages, montagnes enneigées, collines. Il s'étire à la taille donnée. */
export function Paysage({ largeur, hauteur, sol = 46, children }: { largeur: number; hauteur: number; sol?: number; children?: ReactNode }) {
  const w = largeur;
  const b = hauteur - sol; // la ligne du sol
  const mont = (cx: number, h: number, l: number, couleur: string, ombre: string, k: number) => (
    <G key={k}>
      <Path d={`M${cx - l} ${b} L${cx} ${b - h} L${cx + l} ${b} Z`} fill={couleur} />
      <Path d={`M${cx} ${b - h} L${cx + l} ${b} H${cx + l * 0.12} Z`} fill={ombre} />
      <Path d={`M${cx} ${b - h} L${cx - l * 0.27} ${b - h * 0.73} L${cx - l * 0.12} ${b - h * 0.78} L${cx} ${b - h * 0.68} L${cx + l * 0.12} ${b - h * 0.77} L${cx + l * 0.27} ${b - h * 0.73} Z`} fill={SCENE.neige} />
    </G>
  );
  const nuage = (x: number, y: number, k: number) => (
    <G opacity={0.9} transform={`translate(${x} ${y}) scale(${k})`} fill={C.blanc}>
      <Ellipse cx={0} cy={0} rx={30} ry={11} /><Circle cx={-9} cy={-8} r={12} /><Circle cx={9} cy={-6} r={9} />
    </G>
  );
  return (
    <View style={{ width: largeur, height: hauteur, overflow: 'hidden', backgroundColor: C.ciel }}>
      <Svg width={w} height={hauteur} style={StyleSheet.absoluteFill}>
        <Circle cx={w * 0.8} cy={hauteur * 0.22} r={44} fill={C.blanc} opacity={0.3} />
        <Circle cx={w * 0.8} cy={hauteur * 0.22} r={26} fill="#FFF3C4" />
        {nuage(w * 0.2, hauteur * 0.24, 0.9)}
        {nuage(w * 0.56, hauteur * 0.14, 0.7)}
        {mont(w * 0.7, hauteur * 0.56, w * 0.42, SCENE.montLoin, '#92C2D7', 0)}
        {mont(w * 0.22, hauteur * 0.44, w * 0.36, SCENE.montPres, '#73ABC3', 1)}
        <Path d={`M0 ${b - 24} Q${w * 0.3} ${b - 66} ${w * 0.6} ${b - 24} T${w} ${b - 42} V${hauteur} H0 Z`} fill={SCENE.colline} />
        <Rect x={0} y={b} width={w} height={sol} fill={SCENE.herbe} />
        <Path d={`M0 ${b} Q${w / 2} ${b - 14} ${w} ${b} Z`} fill={SCENE.herbe} />
      </Svg>
      {children}
    </View>
  );
}
