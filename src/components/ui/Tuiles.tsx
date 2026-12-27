import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { C } from '@/constants/couleurs';
import { ICONES } from '@/constants/images';
import { P } from '@/constants/polices';
import { DESSIN, type Choix } from '@/core';

const ECART = 8;

interface Props<T extends Choix> {
  choix: readonly T[];
  choisis: readonly string[];
  onChoix: (x: T) => void;
  /** Un seul choix possible : deux grandes tuiles. */
  unique?: boolean;
  /** Ce qu'on ne veut pas : une croix au lieu d'une coche. */
  refus?: boolean;
}

/** Des choix en images, en grille de tuiles égales. */
export function Tuiles<T extends Choix>({ choix, choisis, onChoix, unique, refus }: Props<T>) {
  const [largeur, setLargeur] = useState(0);
  const parRangee = unique ? 2 : largeur >= 480 ? 5 : largeur >= 310 ? 4 : 3;
  const cote = Math.floor((largeur - ECART * (parRangee - 1)) / parRangee);
  const couleur = refus ? C.nuit : C.accent;
  return (
    <View accessibilityRole={unique ? 'radiogroup' : undefined} onLayout={(e) => setLargeur(e.nativeEvent.layout.width)} style={s.grille}>
      {largeur > 0 && choix.map((x) => {
        const actif = choisis.includes(x);
        return (
          <Pressable
            key={x}
            accessibilityRole={unique ? 'radio' : 'checkbox'}
            accessibilityLabel={x}
            aria-checked={actif}
            onPress={() => onChoix(x)}
            style={[s.tuile, { width: cote }, actif && { borderColor: couleur, backgroundColor: C.blanc }]}>
            <Image source={ICONES[DESSIN[x]]} contentFit="contain" style={[{ width: unique ? 76 : Math.min(cote - 16, 72), aspectRatio: 1 }, actif && refus && { opacity: 0.45 }]} />
            <Text numberOfLines={2} style={[s.nom, unique && { fontSize: 14 }, actif && { fontFamily: P.gras }]}>{x.charAt(0).toUpperCase() + x.slice(1)}</Text>
            {actif ? <View style={[s.marque, { backgroundColor: couleur }]}><Text style={s.signe}>{refus ? '✕' : '✓'}</Text></View> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: ECART, width: '100%', maxWidth: 560 },
  tuile: { alignItems: 'center', gap: 4, paddingVertical: 8, paddingHorizontal: 3, borderRadius: 18, borderWidth: 2.5, borderColor: C.craie, backgroundColor: C.craie },
  nom: { fontFamily: P.normal, fontSize: 12, lineHeight: 14, color: C.nuit, textAlign: 'center' },
  marque: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  signe: { fontFamily: P.gras, fontSize: 13, lineHeight: 22, color: C.blanc },
});
