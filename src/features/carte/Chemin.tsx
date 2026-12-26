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

/** Le chemin : un large sentier de terre. La partie parcourue garde les traces de pas de Kilo. */
export const Chemin = memo(function Chemin({ largeur, hauteur, debut, fin, actuelle, x, y }: Props) {
  const tout = trace(debut, fin, x, y);
  const pas = trace(debut, Math.min(actuelle, fin), x, y);
  const trait = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={largeur} height={hauteur}>
        <Path d={tout} stroke="rgba(0,0,0,0.14)" strokeWidth={30} transform="translate(0 5)" {...trait} />
        <Path d={tout} stroke={CARTE.cheminBord} strokeWidth={28} {...trait} />
        <Path d={tout} stroke={CARTE.chemin} strokeWidth={22} {...trait} />
        <Path d={tout} stroke={CARTE.cheminOrniere} strokeWidth={8} strokeDasharray="1 17" opacity={0.8} {...trait} />
        {/* Les traces de pas : pied gauche, pied droit. */}
        <Path d={pas} stroke={CARTE.cheminBord} strokeWidth={5} strokeDasharray="4 22" transform="translate(-5 0)" {...trait} />
        <Path d={pas} stroke={CARTE.cheminBord} strokeWidth={5} strokeDasharray="4 22" strokeDashoffset={13} transform="translate(5 0)" {...trait} />
      </Svg>
    </View>
  );
});
