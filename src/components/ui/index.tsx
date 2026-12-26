import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { C } from '@/constants/couleurs';
import { BottomTabInset } from '@/constants/theme';

// Les briques d'interface partagées par tous les écrans (mode sombre).

/** Sur le web (aperçu de développement), la barre d'onglets est en haut : on lui laisse la place. */
export const HAUT_WEB = Platform.OS === 'web' ? 12 : 0; // un peu d'air en haut sur le web (pas de barre d'état)

export function Ecran({ children, fond = C.encre, defile = true }: { children: ReactNode; fond?: string; defile?: boolean }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: fond }} edges={['top']}>
      {defile ? <ScrollView contentContainerStyle={s.contenu}>{children}</ScrollView> : children}
    </SafeAreaView>
  );
}

export const Titre = ({ children, taille = 38, style }: { children: ReactNode; taille?: number; style?: StyleProp<TextStyle> }) => (
  <Text style={[s.titre, { fontSize: taille, lineHeight: taille * 1.05 }, style]}>{children}</Text>
);
export const Texte = ({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) => <Text style={[s.texte, style]}>{children}</Text>;
export const Discret = ({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) => <Text style={[s.discret, style]}>{children}</Text>;
export const Section = ({ children }: { children: ReactNode }) => <Text style={s.section}>{children}</Text>;

type BoutonProps = { titre: string; onPress: () => void; variante?: 'accent' | 'clair' | 'contour'; inactif?: boolean };
export function Bouton({ titre, onPress, variante = 'accent', inactif }: BoutonProps) {
  const fond = variante === 'accent' ? C.accent : variante === 'clair' ? C.ivoire : 'transparent';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={inactif}
      onPress={onPress}
      style={({ pressed }) => [s.bouton, { backgroundColor: fond, opacity: inactif ? 0.35 : pressed ? 0.8 : 1 }, variante === 'contour' && s.contour]}>
      <Text style={[s.boutonTexte, { color: variante === 'clair' ? C.encre : C.ivoire }, variante === 'contour' && { fontSize: 15, fontWeight: '600', letterSpacing: 0 }]}>
        {variante === 'contour' ? titre : titre.toUpperCase()}
      </Text>
    </Pressable>
  );
}

export function Puce({ libelle, actif, onPress, etire, couleur, fond = C.encre2 }: { libelle: string; actif?: boolean; onPress: () => void; etire?: boolean; couleur?: string; fond?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!actif }}
      onPress={onPress}
      style={[s.puce, { backgroundColor: fond }, etire && { flex: 1, paddingHorizontal: 4 }, actif && { backgroundColor: couleur ?? C.accent }]}>
      <Text style={[s.puceTexte, actif && { fontWeight: '700', color: couleur ? C.encre : C.blanc }]}>{libelle}</Text>
    </Pressable>
  );
}

export const Puces = ({ children }: { children: ReactNode }) => <View style={s.puces}>{children}</View>;
export const Ligne = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[s.ligne, style]}>{children}</View>;
export const Bloc = ({ children, fond = C.encre2, style }: { children: ReactNode; fond?: string; style?: StyleProp<ViewStyle> }) => (
  <View style={[s.bloc, { backgroundColor: fond }, style]}>{children}</View>
);

export function Compteur({ libelle, valeur, onMoins, onPlus }: { libelle: string; valeur: string; onMoins: () => void; onPlus: () => void }) {
  return (
    <View style={s.compteur}>
      <Texte style={{ flex: 1 }}>{libelle}</Texte>
      <Pressable accessibilityLabel={`Moins, ${libelle}`} onPress={onMoins} style={s.rond}><Text style={s.rondTexte}>−</Text></Pressable>
      <Text style={s.compteurValeur}>{valeur}</Text>
      <Pressable accessibilityLabel={`Plus, ${libelle}`} onPress={onPlus} style={s.rond}><Text style={s.rondTexte}>+</Text></Pressable>
    </View>
  );
}

/** Barre de progression, `ratio` de 0 à 1. */
export function Barre({ ratio, couleur = C.accent, hauteur = 10 }: { ratio: number; couleur?: string; hauteur?: number }) {
  return (
    <View style={{ height: hauteur, borderRadius: hauteur / 2, backgroundColor: C.encre3, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(1, ratio)) * 100}%`, height: hauteur, borderRadius: hauteur / 2, backgroundColor: couleur }} />
    </View>
  );
}

/** Graphique en barres simple : une barre par valeur, la dernière en couleur d'accent. */
export function Barres({ valeurs, etiquettes, max, hauteur = 110 }: { valeurs: number[]; etiquettes: string[]; max: number; hauteur?: number }) {
  return (
    <View accessible accessibilityLabel={`Graphique : ${valeurs.join(', ')}`}>
      <View style={{ height: hauteur, flexDirection: 'row', alignItems: 'flex-end', gap: 8, borderBottomWidth: 2, borderColor: C.ivoire }}>
        {valeurs.map((v, i) => (
          <View key={i} style={{ flex: 1, height: Math.max(2, (v / max) * hauteur), borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: i === valeurs.length - 1 ? C.accent : C.ivoire }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
        {etiquettes.map((e, i) => <Text key={i} style={[s.discret, { flex: 1, textAlign: 'center', fontSize: 12 }]}>{e}</Text>)}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  contenu: { padding: 20, paddingTop: 20 + HAUT_WEB, paddingBottom: BottomTabInset + 40, gap: 18 },
  titre: { color: C.ivoire, fontWeight: '900', letterSpacing: 0.3, textTransform: 'uppercase' },
  texte: { color: C.ivoire, fontSize: 16, lineHeight: 22 },
  discret: { color: C.discretSombre, fontSize: 14, fontWeight: '600' },
  section: { color: C.ivoire, fontSize: 22, fontWeight: '900', textTransform: 'uppercase', marginTop: 6 },
  bouton: { minHeight: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  contour: { borderWidth: 2, borderColor: C.encre3, minHeight: 50 },
  boutonTexte: { textAlign: 'center', fontSize: 19, fontWeight: '900', letterSpacing: 0.8 },
  puce: { minHeight: 48, paddingHorizontal: 18, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  puceTexte: { color: C.ivoire, fontSize: 15, fontWeight: '500', textAlign: 'center' },
  puces: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ligne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 52, borderBottomWidth: 1, borderColor: C.encre3 },
  bloc: { borderRadius: 24, padding: 18, gap: 8 },
  compteur: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, borderBottomWidth: 1, borderColor: C.encre3 },
  compteurValeur: { color: C.ivoire, fontSize: 16, fontWeight: '700', minWidth: 78, textAlign: 'center' },
  rond: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.encre2, alignItems: 'center', justifyContent: 'center' },
  rondTexte: { color: C.ivoire, fontSize: 22, fontWeight: '600' },
});
