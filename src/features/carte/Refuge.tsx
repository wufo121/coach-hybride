import { useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { C, CARTE } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import type { EtatRefuge } from '@/core';

/** Un refuge de montagne. `allume` : fenêtres et lanterne éclairées, cheminée qui fume, fanion hissé. */
export function DessinRefuge({ allume, taille = 92 }: { allume: boolean; taille?: number }) {
  const halo = `halo${useId().replace(/\W/g, '')}`;
  const vitre = allume ? CARTE.lanterne : '#5B6B75';
  return (
    <Svg width={taille} height={taille * 0.92} viewBox="0 0 100 92">
      <Defs>
        <RadialGradient id={halo} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={CARTE.lanterne} stopOpacity={0.75} />
          <Stop offset="1" stopColor={CARTE.lanterne} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={50} cy={84} rx={44} ry={8} fill={CARTE.ombre} />
      {allume ? <Ellipse cx={50} cy={64} rx={50} ry={28} fill={`url(#${halo})`} /> : null}
      {allume ? (
        <G fill={C.blanc} opacity={0.8}>
          <Circle cx={73} cy={16} r={4} /><Circle cx={77} cy={9} r={5} /><Circle cx={84} cy={3} r={3.5} />
        </G>
      ) : null}
      {/* Cheminée */}
      <Rect x={68} y={20} width={10} height={20} fill="#8B8F99" />
      <Rect x={66} y={18} width={14} height={5} rx={1.5} fill="#6B6F7A" />
      {/* Murs en rondins : face au soleil, puis face à l'ombre */}
      <Rect x={16} y={44} width={44} height={40} fill={CARTE.boisClair} />
      <Rect x={60} y={44} width={24} height={40} fill={CARTE.bois} />
      <Path d="M16 52 H84 M16 60 H84 M16 68 H84 M16 76 H84" stroke={CARTE.boisSombre} strokeWidth={1.4} opacity={0.5} />
      {/* Toit */}
      <Path d="M8 48 L38 14 L66 48 Z" fill="#3B5BA9" />
      <Path d="M38 14 L64 14 L93 48 L66 48 Z" fill="#2B4485" />
      <Path d="M8 48 L38 14 L41 17 L14 48 Z" fill={C.blanc} opacity={0.35} />
      {/* Porte et fenêtres */}
      <Path d="M23 84 V66 Q23 60 29.500 60 Q36 60 36 66 V84 Z" fill={CARTE.boisSombre} />
      <Circle cx={33} cy={73} r={1.4} fill={CARTE.lanterne} />
      {[[43, 56, 12], [67, 56, 11]].map(([x, y, l]) => (
        <G key={x}>
          <Rect x={x} y={y} width={l} height={12} rx={1.5} fill={vitre} stroke={CARTE.boisSombre} strokeWidth={2} />
          <Path d={`M${x + l / 2} ${y} v12 M${x} ${y + 6} h${l}`} stroke={CARTE.boisSombre} strokeWidth={1.2} />
        </G>
      ))}
      <Circle cx={38} cy={36} r={5} fill={vitre} stroke={C.blanc} strokeWidth={1.6} />
      {/* Fanion */}
      {allume ? <Path d="M38 14 V1 L52 5.500 L38 10" fill={C.accent} stroke={C.blanc} strokeWidth={1.4} strokeLinejoin="round" /> : null}
    </Svg>
  );
}

/** Le refuge posé au bout d'une semaine, avec son écriteau. (x, y) = le pied du refuge. */
export function Refuge({ x, y, etat, semaine }: { x: number; y: number; etat: EtatRefuge; semaine: number }) {
  return (
    <View
      pointerEvents="none" accessible accessibilityRole="image"
      accessibilityLabel={`Refuge de la semaine ${semaine + 1}, ${etat === 'allume' ? 'allumé' : etat === 'eteint' ? 'atteint, resté éteint' : 'à atteindre'}`}
      style={{ position: 'absolute', left: x - 50, top: y - 80, width: 100, alignItems: 'center' }}>
      <DessinRefuge allume={etat === 'allume'} />
      <Text style={s.ecriteau}>Semaine {semaine + 1}</Text>
    </View>
  );
}

/** L'arche d'arrivée, au sommet : elle enjambe le chemin sur la case de la course. */
export function Arche({ x, y }: { x: number; y: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - 75, top: y - 98 }}>
      <Svg width={150} height={130} viewBox="0 0 150 130">
        <Ellipse cx={17} cy={122} rx={15} ry={5} fill={CARTE.ombre} />
        <Ellipse cx={133} cy={122} rx={15} ry={5} fill={CARTE.ombre} />
        <Rect x={11} y={34} width={12} height={88} rx={3} fill={C.objectif} />
        <Rect x={127} y={34} width={12} height={88} rx={3} fill={C.objectif} />
        <Rect x={19} y={34} width={4} height={88} fill={CARTE.caseObjectifTranche} />
        <Rect x={135} y={34} width={4} height={88} fill={CARTE.caseObjectifTranche} />
        <Path d="M4 18 Q75 2 146 18 V44 Q75 28 4 44 Z" fill={C.foret} />
        {/* Damier d'arrivée */}
        {Array.from({ length: 14 }, (_, i) => {
          const px = 8 + i * 9.7;
          const creux = 16 * (1 - ((px - 71) / 71) ** 2);
          return <Rect key={i} x={px} y={(i % 2 ? 22 : 29) + 11 - creux} width={8} height={7} fill={C.blanc} />;
        })}
        {[[17, 34], [133, 34]].map(([px, py]) => <Path key={px} d={`M${px} ${py - 14} V${py - 32} L${px + 13} ${py - 27} L${px} ${py - 22}`} fill={C.accent} stroke={C.blanc} strokeWidth={1.4} strokeLinejoin="round" />)}
      </Svg>
    </View>
  );
}

const s = StyleSheet.create({
  ecriteau: {
    marginTop: -5, backgroundColor: CARTE.boisSombre, color: C.blanc, fontFamily: P.gras, fontSize: 12.5, borderRadius: 7,
    paddingHorizontal: 9, paddingVertical: 3, overflow: 'hidden', borderWidth: 1.5, borderColor: CARTE.boisClair,
  },
});
