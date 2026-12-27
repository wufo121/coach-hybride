import { Image } from 'expo-image';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { C, LUMIERES } from '@/constants/couleurs';
import { BANDES } from '@/constants/images';
import { P } from '@/constants/polices';
import { decrireDecor } from '@/core';

/** Un décor dans un rond. `cachee` : pas encore découvert, on devine seulement ses couleurs. */
export function Vignette({ decor, taille, cachee = false }: { decor: number; taille: number; cachee?: boolean }) {
  // Une bande fait 10 × 11,6 unités ; on montre son milieu, là où le décor est pur.
  const largeur = taille * 1.5;
  const { paysage, lumiere, nom } = decrireDecor(decor);
  const teinte = LUMIERES[lumiere];
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={cachee ? 'Décor à découvrir' : nom} style={[s.rond, { width: taille, height: taille, borderRadius: taille / 2, borderWidth: Math.max(3, taille * 0.045) }]}>
      <Image source={BANDES[paysage * 2]} blurRadius={cachee ? 6 : 0} contentFit="fill" style={{ position: 'absolute', left: -0.28 * taille, top: -0.36 * taille, width: largeur, height: largeur * 1.16 }} />
      {teinte ? <View style={[StyleSheet.absoluteFill, { backgroundColor: teinte.teinte, opacity: teinte.force }]} /> : null}
      {cachee ? <View style={s.voile}><Text style={[s.mystere, { fontSize: taille * 0.72, lineHeight: taille * 0.72 }]}>?</Text></View> : null}
    </View>
  );
}

/** On vient d'entrer dans un nouveau décor : son nom apparaît sur la carte, puis s'efface tout seul. */
export function NomDuDecor({ decor, top, fini }: { decor: number; top: number; fini: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const vers = (toValue: number, duration: number) => Animated.timing(v, { toValue, duration, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' });
    const animation = Animated.sequence([vers(1, 700), Animated.delay(2400), vers(2, 700)]);
    animation.start(({ finished }) => { if (finished) fini(); });
    return () => animation.stop();
  }, [decor]);
  return (
    <Animated.View pointerEvents="none" accessible accessibilityLiveRegion="polite" accessibilityLabel={`Nouveau décor : ${decrireDecor(decor).nom}`} style={[s.nom, { paddingTop: top, opacity: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1, 2], outputRange: [18, 0, -10] }) }] }]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs><LinearGradient id="voileDuNom" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={C.nuit} stopOpacity={0.72} /><Stop offset="0.6" stopColor={C.nuit} stopOpacity={0.6} /><Stop offset="1" stopColor={C.nuit} stopOpacity={0} /></LinearGradient></Defs>
        <Rect width="100%" height="100%" fill="url(#voileDuNom)" />
      </Svg>
      <Text style={s.nomPetit}>Tu entres dans un nouveau décor</Text>
      <Text style={s.nomGrand}>{decrireDecor(decor).nom}</Text>
    </Animated.View>
  );
}

const ombre = { textShadowColor: 'rgba(21, 20, 58, 0.55)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 10 };
const s = StyleSheet.create({
  rond: { overflow: 'hidden', borderColor: C.blanc, backgroundColor: C.craie },
  voile: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(21, 20, 58, 0.34)', alignItems: 'center', justifyContent: 'center' },
  mystere: { color: C.blanc, fontFamily: P.noir },
  nom: { position: 'absolute', top: -20, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: 70, alignItems: 'center' },
  nomPetit: { color: C.blanc, fontFamily: P.gras, fontSize: 15, ...ombre },
  nomGrand: { color: C.blanc, fontFamily: P.noir, fontSize: 58, lineHeight: 60, textAlign: 'center', ...ombre },
});
