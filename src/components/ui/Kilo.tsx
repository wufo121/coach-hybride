import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';

import { C } from '@/constants/couleurs';
import { KILO } from '@/constants/images';
import { P } from '@/constants/polices';

/** `calme` : il attend. `content` : bras levés, il fête. `effort` : il serre les dents. `dort` : repos. */
export type Humeur = 'calme' | 'content' | 'effort' | 'dort';

const natif = Platform.OS !== 'web';

/** Les pieds de Kilo sont à cette hauteur dans son image (0 = haut, 1 = bas). */
export const PIEDS = 0.903;

/** Vrai si le téléphone demande moins d'animations. */
export function useMouvementReduit() {
  const [reduit, setReduit] = useState(false);
  useEffect(() => {
    let actif = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((r) => { if (actif) setReduit(r); });
    return () => { actif = false; };
  }, []);
  return reduit;
}

/** Une petite animation image par image. Toutes les images restent chargées : on ne montre que la bonne, sans clignotement. */
export function ImageParImage({ images, i, largeur, hauteur }: { images: number[]; i: number; largeur: number; hauteur: number }) {
  return (
    <View style={{ width: largeur, height: hauteur }}>
      {images.map((source, k) => <Image key={k} source={source} style={[StyleSheet.absoluteFill, { opacity: k === i ? 1 : 0 }]} contentFit="contain" />)}
    </View>
  );
}

/** Kilo, la mascotte : un kettlebell en chaussures de running. L'image est carrée. */
export function Kilo({ taille = 72, humeur = 'calme' }: { taille?: number; humeur?: Humeur }) {
  // Il cligne des yeux de temps en temps.
  const [ferme, setFerme] = useState(false);
  useEffect(() => {
    if (humeur !== 'calme') return;
    let fin: ReturnType<typeof setTimeout>;
    const id = setInterval(() => { setFerme(true); fin = setTimeout(() => setFerme(false), 140); }, 3400);
    return () => { clearInterval(id); clearTimeout(fin); setFerme(false); };
  }, [humeur]);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Kilo, la mascotte" style={{ width: taille, height: taille }}>
      {humeur === 'calme'
        ? <ImageParImage images={[KILO.calme, KILO.clin]} i={ferme ? 1 : 0} largeur={taille} hauteur={taille} />
        : <Image source={KILO[humeur]} style={StyleSheet.absoluteFill} contentFit="contain" />}
    </View>
  );
}

/** Kilo qui saute sur place : il s'écrase à la réception, comme une balle (fin de séance). */
export function KiloSaute({ taille, humeur = 'content', hauteur = 18 }: { taille: number; humeur?: Humeur; hauteur?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  const reduit = useMouvementReduit();
  useEffect(() => {
    if (reduit) return;
    const vers = (toValue: number, duration: number, easing: (n: number) => number) => Animated.timing(v, { toValue, duration, easing, useNativeDriver: natif });
    const boucle = Animated.loop(Animated.sequence([vers(-1, 160, Easing.out(Easing.quad)), vers(1, 300, Easing.out(Easing.quad)), vers(0, 260, Easing.in(Easing.quad)), vers(-0.7, 90, Easing.out(Easing.quad)), vers(0, 140, Easing.inOut(Easing.quad)), Animated.delay(260)]));
    boucle.start();
    return () => boucle.stop();
  }, [v, reduit]);
  // -1 : écrasé au sol. 0 : posé. 1 : en haut du saut.
  const echelle = (bas: number, haut: number) => v.interpolate({ inputRange: [-1, 0, 1], outputRange: [bas, 1, haut] });
  return (
    <Animated.View style={{ transformOrigin: `50% ${PIEDS * 100}%`, transform: [{ translateY: v.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 0, -hauteur] }) }, { scaleX: echelle(1.08, 0.97) }, { scaleY: echelle(0.88, 1.04) }] }}>
      <Kilo taille={taille} humeur={humeur} />
    </Animated.View>
  );
}

/** Kilo qui parle dans une bulle. */
export function KiloDit({ texte, humeur, fond = C.craie }: { texte: string; humeur?: Humeur; fond?: string }) {
  return (
    <View style={s.rang}>
      <Kilo taille={104} humeur={humeur} />
      <View style={[s.bulle, { backgroundColor: fond }]}><Text style={s.bulleTexte}>{texte}</Text></View>
    </View>
  );
}

const s = StyleSheet.create({
  rang: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bulle: { flex: 1, borderRadius: 18, borderBottomLeftRadius: 4, paddingHorizontal: 16, paddingVertical: 14 },
  bulleTexte: { color: C.nuit, fontSize: 16, fontFamily: P.demi, lineHeight: 21 },
});
