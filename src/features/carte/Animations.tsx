import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { C } from '@/constants/couleurs';

// Les petites animations de la carte. Toutes tournent en boucle, sans toucher à l'état de l'app.
const natif = Platform.OS !== 'web';

/** Une valeur qui va de 0 à 1 puis revient à 0, en boucle. `aller` : seulement 0 → 1, puis repart de 0. */
export function useBoucle(duree: number, { delai = 0, aller = false } = {}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const vers = (a: number, d: number) => Animated.timing(v, { toValue: a, duration: d, easing: aller ? Easing.linear : Easing.inOut(Easing.sin), useNativeDriver: natif });
    const boucle = Animated.loop(aller ? vers(1, duree) : Animated.sequence([vers(1, duree / 2), vers(0, duree / 2)]));
    const id = setTimeout(() => boucle.start(), delai);
    return () => { clearTimeout(id); boucle.stop(); };
  }, [v, duree, delai, aller]);
  return v;
}

/** Un anneau qui s'agrandit et s'efface : « c'est ici ». */
export function Pulsation({ taille, couleur }: { taille: number; couleur: string }) {
  const v = useBoucle(1600, { aller: true });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', width: taille, height: taille, borderRadius: taille / 2, borderWidth: 4, borderColor: couleur,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.75] }) }],
      }}
    />
  );
}

/** Fait flotter son contenu de haut en bas (Kilo qui respire). */
export function Flotte({ children, amplitude = 5, duree = 1800 }: { children: ReactNode; amplitude?: number; duree?: number }) {
  const v = useBoucle(duree);
  return <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -amplitude] }) }] }}>{children}</Animated.View>;
}

/** La flamme du feu de camp. `x`, `y` : le pied de la flamme. */
export function Flamme({ x, y }: { x: number; y: number }) {
  const v = useBoucle(520);
  const w = useBoucle(780, { delai: 200 });
  const langue = (t: Animated.Value, l: number, h: number, couleur: string, dx: number) => (
    <Animated.View style={{
      position: 'absolute', left: -l / 2 + dx, bottom: 0, width: l, height: h, backgroundColor: couleur,
      borderTopLeftRadius: l, borderTopRightRadius: l, borderBottomLeftRadius: l / 2, borderBottomRightRadius: l / 2,
      transform: [{ scaleY: t.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.15] }) }],
    }} />
  );
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x, top: y - 26, width: 0, height: 26 }}>
      {langue(w, 18, 24, '#FF7A1A', 0)}
      {langue(v, 11, 16, '#FFD23F', 1)}
    </View>
  );
}

/** Des reflets qui scintillent sur un lac. */
export function Reflets({ x, y, largeur }: { x: number; y: number; largeur: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - largeur / 2, top: y, width: largeur }}>
      {[0, 1, 2].map((i) => <Reflet key={i} i={i} largeur={largeur} />)}
    </View>
  );
}
function Reflet({ i, largeur }: { i: number; largeur: number }) {
  const v = useBoucle(2200 + i * 500, { delai: i * 400 });
  return (
    <Animated.View style={{
      position: 'absolute', top: i * 9, left: largeur * (0.22 + i * 0.16), width: largeur * 0.18, height: 3, borderRadius: 2, backgroundColor: C.blanc,
      opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.85] }),
      transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-5, 5] }) }],
    }} />
  );
}

/** Des flocons qui tombent sur toute la zone. */
export function Flocons({ largeur, hauteur, nombre, graine }: { largeur: number; hauteur: number; nombre: number; graine: number }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: nombre }, (_, i) => {
        const a = ((graine + i) * 9301 + 49297) % 233280 / 233280;
        return <Flocon key={i} x={a * largeur} hauteur={hauteur} duree={5000 + a * 4000} delai={i * 650} taille={3 + (i % 3) * 1.5} />;
      })}
    </View>
  );
}
function Flocon({ x, hauteur, duree, delai, taille }: { x: number; hauteur: number; duree: number; delai: number; taille: number }) {
  const v = useBoucle(duree, { delai, aller: true });
  return (
    <Animated.View style={{
      position: 'absolute', left: x, top: 0, width: taille, height: taille, borderRadius: taille, backgroundColor: C.blanc,
      opacity: v.interpolate({ inputRange: [0, 0.1, 0.9, 1], outputRange: [0, 0.95, 0.95, 0] }),
      transform: [
        { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, hauteur] }) },
        { translateX: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 8, 0, -8, 0] }) },
      ],
    }} />
  );
}

/** Un petit nuage qui traverse la zone, avec son ombre au sol. */
export function NuageVolant({ largeur, y, duree, delai }: { largeur: number; y: number; duree: number; delai: number }) {
  const v = useBoucle(duree, { delai, aller: true });
  const translateX = v.interpolate({ inputRange: [0, 1], outputRange: [-130, largeur + 30] });
  return (
    <>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: y + 70, left: 0, width: 90, height: 22, borderRadius: 40, backgroundColor: 'rgba(20,30,20,0.12)', transform: [{ translateX }] }} />
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: y, left: 0, width: 100, height: 46, opacity: 0.88, transform: [{ translateX }] }}>
        <View style={[s.bulle, { left: 0, top: 18, width: 44, height: 28 }]} />
        <View style={[s.bulle, { left: 22, top: 2, width: 44, height: 44 }]} />
        <View style={[s.bulle, { left: 52, top: 12, width: 40, height: 34 }]} />
      </Animated.View>
    </>
  );
}

/** Le bord des nuages qui cachent la zone suivante : des boules qui ondulent doucement. */
export function BordNuages({ largeur, y }: { largeur: number; y: number }) {
  const v = useBoucle(6000);
  const n = Math.ceil(largeur / 56) + 2;
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -40, top: y - 30, width: largeur + 80, height: 60, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-12, 12] }) }] }}>
      {Array.from({ length: n }, (_, i) => (
        <View key={i} style={[s.bulle, { left: i * 56, top: i % 2 ? 4 : 14, width: 72 + (i % 3) * 10, height: 50 + (i % 3) * 8, backgroundColor: '#F4F6FA' }]} />
      ))}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  bulle: { position: 'absolute', borderRadius: 999, backgroundColor: C.blanc },
});

/**
 * Place son contenu en (x, y). Quand `cle` change (Kilo avance d'une case), il y va en sautant.
 */
export function Deplace({ x, y, cle, children }: { x: number; y: number; cle: number; children: ReactNode }) {
  const pos = useRef(new Animated.ValueXY({ x, y })).current;
  const saut = useRef(new Animated.Value(0)).current;
  const avant = useRef(cle);
  useEffect(() => {
    if (avant.current === cle) { pos.setValue({ x, y }); return; }
    avant.current = cle;
    const t = (v: Animated.Value, a: number, e: (n: number) => number) => Animated.timing(v, { toValue: a, duration: 330, easing: e, useNativeDriver: natif });
    Animated.parallel([
      Animated.timing(pos, { toValue: { x, y }, duration: 660, easing: Easing.inOut(Easing.quad), useNativeDriver: natif }),
      Animated.sequence([t(saut, 1, Easing.out(Easing.quad)), t(saut, 0, Easing.in(Easing.quad))]),
    ]).start();
  }, [x, y, cle, pos, saut]);
  const translateY = Animated.add(pos.y, saut.interpolate({ inputRange: [0, 1], outputRange: [0, -44] }));
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateX: pos.x }, { translateY }] }}>
      {children}
    </Animated.View>
  );
}
