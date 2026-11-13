import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { CARTE } from '@/constants/couleurs';

type Props = {
  largeur: number;
  hauteur: number;
  debut: number;
  fin: number;
  actuelle: number;
  x: (t: number) => number;
  y: (t: number) => number;
};

/** Le tracé du chemin entre t = a et t = b, en petits segments (assez fins pour paraître courbe). */
function trace(a: number, b: number, x: Props['x'], y: Props['y']) {
  if (b <= a) return '';
  let d = `M${x(a).toFixed(1)} ${y(a).toFixed(1)}`;
  for (let t = a + 0.08; t < b; t += 0.08) d += ` L${x(t).toFixed(1)} ${y(t).toFixed(1)}`;
  return `${d} L${x(b).toFixed(1)} ${y(b).toFixed(1)}`;
}

/**
 * Le chemin : une vraie ligne (sentier de sable bordé) pour la partie parcourue,
 * des petits points blancs pour la suite.
 */
export const Chemin = memo(function Chemin({ largeur, hauteur, debut, fin, actuelle, x, y }: Props) {
  const fait = trace(debut, Math.min(actuelle, fin), x, y);
  const avenir = trace(Math.max(actuelle, debut), fin, x, y);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={largeur} height={hauteur}>
        {/* À venir : pointillés fins. */}
        <Path d={avenir} stroke="rgba(0,0,0,0.12)" strokeWidth={5} strokeDasharray="0.1 12" strokeLinecap="round" fill="none" transform="translate(0 2)" />
        <Path d={avenir} stroke={CARTE.cheminAVenir} strokeWidth={5} strokeDasharray="0.1 12" strokeLinecap="round" fill="none" />
        {/* Parcouru : ombre, bord, sable, puis un reflet au centre pour le relief. */}
        <Path d={fait} stroke="rgba(0,0,0,0.16)" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" transform="translate(0 3)" />
        <Path d={fait} stroke={CARTE.cheminBord} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Path d={fait} stroke={CARTE.chemin} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Path d={fait} stroke="rgba(255,255,255,0.55)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" transform="translate(-1 -1)" />
      </Svg>
    </View>
  );
});
