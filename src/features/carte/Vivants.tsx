import { Image } from 'expo-image';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

import { useMouvementReduit } from '@/components/ui/avatar/Avatar';
import { C, LUCIOLE, METEO } from '@/constants/couleurs';
import fresque from '@/constants/fresque.json';
import { PARCOURS, VIVANTS } from '@/constants/images';

import { useBoucle } from './Animations';

// Tout ce qui bouge sur la carte : les animaux, les bateaux, la grande roue, ce qui tombe du ciel. Aucun ne se touche.

export type Vivant = (typeof fresque.vivants)[number];

type Temps = ReturnType<typeof Animated.modulo>;

/** Une boucle qui ne part pas de zéro (`phase` de 0 à 1) : sinon tout bougerait en même temps. */
function useDecale(duree: number, phase: number): Temps {
  const v = useBoucle(duree, { aller: true });
  return useMemo(() => Animated.modulo(Animated.add(v, phase), 1), [v, phase]);
}

/** Le mouvement de chaque geste. `v` va de 0 à 1 puis recommence ; `u` : une unité du studio, en points. */
const GESTES: Record<string, { duree: number; style: (v: Temps, u: number) => object }> = {
  // Il va et vient, et se retourne au bout.
  glisse: { duree: 9000, style: (v, u) => ({ transform: [
    { translateX: v.interpolate({ inputRange: [0, 0.46, 0.5, 0.96, 1], outputRange: [-0.6 * u, 0.6 * u, 0.6 * u, -0.6 * u, -0.6 * u] }) },
    { scaleX: v.interpolate({ inputRange: [0, 0.46, 0.5, 0.96, 1], outputRange: [1, 1, -1, -1, 1] }) },
  ] }) },
  flotte: { duree: 4600, style: (v, u) => ({ transform: [
    { translateY: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -0.07 * u, 0, 0.07 * u, 0] }) },
    { rotate: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['0deg', '4deg', '0deg', '-4deg', '0deg'] }) },
  ] }) },
  plane: { duree: 13000, style: (v, u) => ({ transform: [
    { translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -0.7 * u, 0] }) },
    { translateX: v.interpolate({ inputRange: [0, 0.25, 0.75, 1], outputRange: [0, 0.35 * u, -0.35 * u, 0] }) },
  ] }) },
  saute: { duree: 3600, style: (v, u) => ({ transform: [{ translateY: v.interpolate({ inputRange: [0, 0.08, 0.16, 0.24, 0.32, 1], outputRange: [0, -0.45 * u, 0, -0.3 * u, 0, 0] }) }] }) },
  volette: { duree: 7000, style: (v, u) => ({ transform: [
    { translateX: v.interpolate({ inputRange: [0, 0.2, 0.45, 0.7, 1], outputRange: [0, 0.8 * u, 0.3 * u, -0.7 * u, 0] }) },
    { translateY: v.interpolate({ inputRange: [0, 0.2, 0.45, 0.7, 1], outputRange: [0, -0.7 * u, -1.1 * u, -0.4 * u, 0] }) },
    { scaleX: v.interpolate({ inputRange: Array.from({ length: 41 }, (_, i) => i / 40), outputRange: Array.from({ length: 41 }, (_, i) => (i % 2 ? 0.35 : 1)) }) },
  ] }) },
  tourne: { duree: 9000, style: (v) => ({ transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }) },
  tourneLent: { duree: 40000, style: (v) => ({ transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }) },
  brille: { duree: 3200, style: (v) => ({ opacity: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.45, 1, 0.45] }) }) },
  traverse: { duree: 15000, style: (v, u) => ({ transform: [
    { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-6.5 * u, 6.5 * u] }) },
    { translateY: v.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [0, -0.9 * u, -0.4 * u, -1.6 * u] }) },
  ] }) },
  telepherique: { duree: 26000, style: (v, u) => ({ transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-6 * u, 6 * u] }) }] }) },
};

/** Un vivant de la fresque. (x, y) : son pied ou son axe, en points. */
export function VivantSurLaCarte({ vivant, x, y, u }: { vivant: Vivant; x: number; y: number; u: number }) {
  const { duree, style } = GESTES[vivant.geste];
  const v = useDecale(duree, (vivant.borne * 0.137) % 1);
  const mouvement = useMemo(() => style(v, u), [style, v, u]);
  const [gauche, haut, largeur, hauteur] = vivant.cadre;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x + gauche * u, top: y + haut * u, width: largeur * u, height: hauteur * u }, mouvement]}>
      <Image source={VIVANTS[vivant.image]} accessible={false} contentFit="fill" style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

// --- Le ciel ----------------------------------------------------------------------------------------------------
const NOMBRE = 14;

/** Un pétale, un flocon ou un confetti qui tombe en se balançant. `i` décide de sa place, de sa taille et de sa vitesse. */
function Particule({ i, forme, teinte, largeur, hauteur }: { i: number; forme: string; teinte: string; largeur: number; hauteur: number }) {
  const hasard = (n: number) => { const h = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return h - Math.floor(h); };
  const v = useDecale(9000 + hasard(1) * 8000, hasard(2));
  const taille = forme === 'flocon' ? 4 + hasard(3) * 6 : 7 + hasard(3) * 5;
  const vague = 14 + hasard(4) * 26;
  return (
    <Animated.View style={{
      position: 'absolute', left: hasard(5) * largeur, top: -20, width: taille, height: forme === 'confetti' ? taille * 0.55 : taille, backgroundColor: teinte,
      borderRadius: forme === 'confetti' ? 2 : taille / 2, ...(forme === 'petale' ? { borderTopRightRadius: 1 } : null),
      opacity: v.interpolate({ inputRange: [0, 0.06, 0.85, 1], outputRange: [0, 0.9, 0.9, 0] }),
      transform: [
        { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, hauteur + 40] }) },
        { translateX: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, vague, 0, -vague, 0] }) },
        { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${360 + hasard(6) * 540}deg`] }) },
      ],
    }} />
  );
}

/** Une luciole qui s'allume, s'éteint et flotte sur place. */
function Luciole({ i, largeur, hauteur }: { i: number; largeur: number; hauteur: number }) {
  const v = useDecale(5000 + ((i * 37) % 11) * 400, (i * 0.618) % 1);
  return (
    <Animated.View style={{
      position: 'absolute', left: ((i * 0.618) % 1) * largeur, top: ((i * 0.381 + 0.1) % 1) * hauteur, width: 7, height: 7, borderRadius: 4, backgroundColor: LUCIOLE, shadowColor: LUCIOLE, shadowOpacity: 1, shadowRadius: 8, shadowOffset: { width: 0, height: 0 },
      opacity: v.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [0, 1, 0.2, 0] }),
      transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, -26] }) }, { translateX: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 14, 0] }) }],
    }} />
  );
}

/** Ce qui tombe du ciel dans le paysage qu'on regarde. En changeant de paysage, l'un s'efface pendant que l'autre arrive. */
export function Meteo({ paysage, nuit, largeur, hauteur }: { paysage: number; nuit: boolean; largeur: number; hauteur: number }) {
  const reduit = useMouvementReduit();
  if (reduit) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {METEO.map((m, i) => (m && Math.abs(i - paysage) <= 1 ? <Averse key={i} visible={i === paysage && !nuit} meteo={m} largeur={largeur} hauteur={hauteur} /> : null))}
      {nuit ? Array.from({ length: NOMBRE }, (_, i) => <Luciole key={i} i={i} largeur={largeur} hauteur={hauteur} />) : null}
    </View>
  );
}

function Averse({ visible, meteo, largeur, hauteur }: { visible: boolean; meteo: NonNullable<(typeof METEO)[number]>; largeur: number; hauteur: number }) {
  const o = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(o, { toValue: visible ? 1 : 0, duration: 1400, useNativeDriver: Platform.OS !== 'web' }).start(); }, [o, visible]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: o }]}>
      {Array.from({ length: NOMBRE }, (_, i) => <Particule key={i} i={i} forme={meteo.forme} teinte={meteo.teintes[i % meteo.teintes.length]} largeur={largeur} hauteur={hauteur} />)}
    </Animated.View>
  );
}

/** L'ombre d'un nuage qu'on ne voit pas : elle glisse sur le sol. */
export function OmbreDeNuage({ largeur, y, taille, duree, delai }: { largeur: number; y: number; taille: number; duree: number; delai: number }) {
  const v = useBoucle(duree, { aller: true, delai });
  return (
    <Animated.View style={{ position: 'absolute', top: y, left: 0, pointerEvents: 'none', opacity: 0.07, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-taille - 20, largeur + 20] }) }] }}>
      <Image source={PARCOURS.nuage} tintColor={C.nuit} accessible={false} contentFit="fill" style={{ width: taille, height: taille * 0.567 }} />
    </Animated.View>
  );
}
