import { useEffect, useId, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';

/** `calme` : il attend. `content` : bras levés, il fête. `effort` : il serre les dents. `dort` : repos. */
export type Humeur = 'calme' | 'content' | 'effort' | 'dort';

const MARINE = '#1B2140';
const natif = Platform.OS !== 'web';

/** Un disque de fonte vu de côté : face, reflet et contour clair (Kilo reste lisible sur le sentier). */
function Disque({ x, y, l, h, couleur, reflet }: { x: number; y: number; l: number; h: number; couleur: string; reflet: string }) {
  return (
    <G>
      <Rect x={x} y={y} width={l} height={h} rx={l * 0.42} fill={couleur} stroke={C.blanc} strokeWidth={2.4} />
      <Rect x={x + l * 0.2} y={y + h * 0.12} width={l * 0.22} height={h * 0.5} rx={l * 0.11} fill={reflet} />
    </G>
  );
}

function Yeux({ humeur, ferme }: { humeur: Humeur; ferme: boolean }) {
  if (humeur === 'dort' || (ferme && humeur === 'calme')) {
    return <Path d="M55 53 Q61 58 67 53 M83 53 Q89 58 95 53" stroke={C.blanc} strokeWidth={3.4} strokeLinecap="round" fill="none" />;
  }
  if (humeur === 'content') {
    return <Path d="M54 55 Q61 44 68 55 M82 55 Q89 44 96 55" stroke={C.blanc} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  }
  return (
    <G>
      {[61, 89].map((x) => (
        <G key={x}>
          <Ellipse cx={x} cy={52} rx={8.5} ry={humeur === 'effort' ? 6.5 : 9.5} fill={C.blanc} />
          <Circle cx={x + 1.5} cy={53} r={4.8} fill={MARINE} />
          <Circle cx={x + 3.2} cy={50.6} r={1.8} fill={C.blanc} />
        </G>
      ))}
      {humeur === 'effort' ? <Path d="M51 41 L68 46 M99 41 L82 46" stroke={MARINE} strokeWidth={3.6} strokeLinecap="round" /> : null}
    </G>
  );
}

function Bouche({ humeur }: { humeur: Humeur }) {
  if (humeur === 'dort') return <Ellipse cx={75} cy={69} rx={4} ry={3.2} fill={MARINE} />;
  if (humeur === 'effort') {
    return (
      <G>
        <Rect x={65} y={64} width={20} height={9} rx={4} fill={C.blanc} />
        <Path d="M70 64 V73 M75 64 V73 M80 64 V73" stroke={MARINE} strokeWidth={1.4} />
      </G>
    );
  }
  return (
    <G>
      <Path d={humeur === 'content' ? 'M63 62 H87 Q87 78 75 78 Q63 78 63 62 Z' : 'M66 64 H84 Q84 74 75 74 Q66 74 66 64 Z'} fill={MARINE} />
      <Path d={humeur === 'content' ? 'M68 74 Q75 68 82 74 Q79 78 75 78 Q71 78 68 74 Z' : 'M70 72 Q75 68 80 72 Q78 74 75 74 Q72 74 70 72 Z'} fill="#FF7C93" />
    </G>
  );
}

/** Kilo, la mascotte haltère : un corps bleu, deux disques de fonte, un bandeau de sport et des baskets. */
export function Kilo({ taille = 72, humeur = 'calme' }: { taille?: number; humeur?: Humeur }) {
  // Un nom de dégradé par Kilo : sur le web, deux dégradés du même nom se masquent d'un onglet à l'autre.
  const corps = `corps${useId().replace(/\W/g, '')}`;
  // Il cligne des yeux de temps en temps.
  const [ferme, setFerme] = useState(false);
  useEffect(() => {
    if (humeur !== 'calme') return;
    let fin: ReturnType<typeof setTimeout>;
    const id = setInterval(() => { setFerme(true); fin = setTimeout(() => setFerme(false), 140); }, 3400);
    return () => { clearInterval(id); clearTimeout(fin); setFerme(false); };
  }, [humeur]);

  const leve = humeur === 'content';
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Kilo, la mascotte" style={{ width: taille, height: taille * 0.8 }}>
      <Svg width={taille} height={taille * 0.8} viewBox="0 0 150 120">
        <Defs>
          <LinearGradient id={corps} x1="0" y1="0" x2="0.35" y2="1">
            <Stop offset="0" stopColor="#7785FF" />
            <Stop offset="0.5" stopColor={C.accent} />
            <Stop offset="1" stopColor="#2F3CD6" />
          </LinearGradient>
        </Defs>
        {/* Jambes et baskets */}
        <Path d="M64 88 V104 M86 88 V104" stroke="#2632B8" strokeWidth={9} strokeLinecap="round" />
        {[60, 90].map((x) => (
          <G key={x}>
            <Path d={`M${x - 11} 113 Q${x - 11} 101 ${x} 101 Q${x + 4} 105 ${x + 10} 106 Q${x + 13} 108 ${x + 12} 113 Z`} fill={C.blanc} stroke={MARINE} strokeWidth={2} strokeLinejoin="round" />
            <Path d={`M${x - 11} 113 H${x + 12}`} stroke={MARINE} strokeWidth={4} strokeLinecap="round" />
          </G>
        ))}
        {/* La barre et ses disques */}
        <Rect x={14} y={54} width={122} height={9} rx={4.5} fill="#8D95AD" stroke={C.blanc} strokeWidth={2} />
        <Disque x={3} y={27} l={18} h={63} couleur={MARINE} reflet="#4A5487" />
        <Disque x={22} y={36} l={12} h={45} couleur="#2D3766" reflet="#6572AE" />
        <Disque x={129} y={27} l={18} h={63} couleur={MARINE} reflet="#4A5487" />
        <Disque x={116} y={36} l={12} h={45} couleur="#2D3766" reflet="#6572AE" />
        {/* Corps */}
        <Rect x={41} y={18} width={68} height={74} rx={28} fill={`url(#${corps})`} stroke={C.blanc} strokeWidth={2.4} />
        <Ellipse cx={57} cy={84} rx={10} ry={3} fill="#FFFFFF" opacity={0.14} />
        {/* Bandeau et son nœud */}
        <Path d="M108 34 L122 25 L119 35 L125 42 L108 39 Z" fill="#E8ECF8" stroke={MARINE} strokeWidth={1.4} strokeLinejoin="round" />
        <Path d="M42.500 40 Q43 34 46 29.500 Q75 35 104 29.500 Q107 34 107.500 40 Q75 46 42.500 40 Z" fill={C.blanc} />
        <Path d="M43 37 Q75 42.500 107 37" stroke="#8D9BFF" strokeWidth={2.6} fill="none" />
        {/* Visage */}
        <Circle cx={50.5} cy={65} r={5} fill="#FF8FA6" opacity={0.75} />
        <Circle cx={99.5} cy={65} r={5} fill="#FF8FA6" opacity={0.75} />
        <Yeux humeur={humeur} ferme={ferme} />
        <Bouche humeur={humeur} />
        {/* Bras : levés quand il fête, sinon il tient sa barre. */}
        <Path d={leve ? 'M44 62 Q30 44 33 18 M106 62 Q120 44 117 18' : 'M45 72 Q36 76 35 62 M105 72 Q114 76 115 62'} stroke={C.blanc} strokeWidth={13} strokeLinecap="round" fill="none" />
        <Path d={leve ? 'M44 62 Q30 44 33 18 M106 62 Q120 44 117 18' : 'M45 72 Q36 76 35 62 M105 72 Q114 76 115 62'} stroke={C.accent} strokeWidth={9} strokeLinecap="round" fill="none" />
        {[leve ? [33, 15] : [35, 59], leve ? [117, 15] : [115, 59]].map(([x, y]) => <Circle key={x} cx={x} cy={y} r={6.5} fill="#7785FF" stroke={C.blanc} strokeWidth={2} />)}
        {humeur === 'effort' ? <Path d="M112 12 Q118 21 112 23 Q106 21 112 12 Z" fill="#8FDBFF" stroke={C.blanc} strokeWidth={1.4} /> : null}
        {humeur === 'dort' ? <Path d="M108 14 H118 L108 25 H118 M122 2 H129 L122 10 H129" stroke={MARINE} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
      </Svg>
    </View>
  );
}

/** Kilo qui sautille sur place (fin de séance, série terminée). */
export function KiloSaute({ taille, humeur = 'content', hauteur = 18 }: { taille: number; humeur?: Humeur; hauteur?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const vers = (toValue: number, easing: (n: number) => number) => Animated.timing(v, { toValue, duration: 300, easing, useNativeDriver: natif });
    const boucle = Animated.loop(Animated.sequence([vers(1, Easing.out(Easing.quad)), vers(0, Easing.in(Easing.quad)), Animated.delay(220)]));
    boucle.start();
    return () => boucle.stop();
  }, [v]);
  return (
    <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -hauteur] }) }] }}>
      <Kilo taille={taille} humeur={humeur} />
    </Animated.View>
  );
}

/** Kilo qui parle dans une bulle. */
export function KiloDit({ texte, humeur, fond = C.mousse }: { texte: string; humeur?: Humeur; fond?: string }) {
  return (
    <View style={s.rang}>
      <Kilo taille={78} humeur={humeur} />
      <View style={[s.bulle, { backgroundColor: fond }]}><Text style={s.bulleTexte}>{texte}</Text></View>
    </View>
  );
}

const s = StyleSheet.create({
  rang: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bulle: { flex: 1, borderRadius: 18, borderBottomLeftRadius: 4, paddingHorizontal: 14, paddingVertical: 12 },
  bulleTexte: { color: C.foret, fontSize: 15, fontFamily: P.demi, lineHeight: 20 },
});
