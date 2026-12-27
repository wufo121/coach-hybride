import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { C } from '@/constants/couleurs';
import { useLargeur } from '@/hooks/use-largeur';

const COULEURS = [C.accent, C.objectif, '#FF8FA6', '#7FD6F5', C.blanc];
const NOMBRE = 36;

/** Une pluie de confettis, une seule fois. Rien si le téléphone demande moins d'animations. */
export function Confettis() {
  const { height } = useWindowDimensions();
  const width = useLargeur();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let actif = true;
    const anime = Animated.timing(v, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' });
    void AccessibilityInfo.isReduceMotionEnabled().then((reduit) => { if (actif && !reduit) anime.start(); });
    return () => { actif = false; anime.stop(); };
  }, [v]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: NOMBRE }, (_, i) => {
        const a = ((i * 7919 + 104729) % 1000) / 1000;
        const debut = (i % 9) * 0.035;
        const entre = (b: number, c: number) => v.interpolate({ inputRange: [debut, debut + 0.7], outputRange: [b, c], extrapolate: 'clamp' });
        return (
          <Animated.View key={i} style={{
            position: 'absolute', top: -20, left: a * width, width: 8 + (i % 3) * 3, height: 12 + (i % 4) * 2, borderRadius: i % 3 ? 2 : 8, backgroundColor: COULEURS[i % COULEURS.length],
            transform: [
              { translateY: entre(0, height + 60) },
              { translateX: entre(0, (i % 2 ? 1 : -1) * (20 + a * 50)) },
              { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * (360 + a * 720)}deg`] }) },
            ],
          }} />
        );
      })}
    </View>
  );
}
