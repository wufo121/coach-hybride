import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { C, CARTE } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { BottomTabInset } from '@/constants/theme';

// Les briques d'interface partagées par tous les écrans (style clair, voir constants/couleurs.ts et polices.ts).

export function Ecran({ children, fond = C.papier, defile = true }: { children: ReactNode; fond?: string; defile?: boolean }) {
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

type BoutonProps = { titre: string; onPress: () => void; variante?: 'accent' | 'contour'; inactif?: boolean };
/** Le bouton. `accent` : l'action principale, en relief comme les cases du sentier, il s'enfonce. `contour` : le reste. */
export function Bouton({ titre, onPress, variante = 'accent', inactif }: BoutonProps) {
  const accent = variante === 'accent';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactif }}
      disabled={inactif}
      onPress={onPress}
      style={({ pressed }) => [s.bouton, accent ? s.accent : s.contour, inactif && { opacity: 0.4 }, pressed && (accent ? s.accentAppuye : { opacity: 0.7 })]}>
      <Text style={[s.boutonTexte, accent ? { color: C.blanc } : s.contourTexte]}>{titre}</Text>
    </Pressable>
  );
}

/** Une action discrète, en texte, avec une zone tactile de 48 px. */
export function Lien({ titre, onPress }: { titre: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.lien, pressed && { opacity: 0.6 }]}>
      <Text style={s.lienTexte}>{titre}</Text>
    </Pressable>
  );
}

export function Puce({ libelle, actif, onPress, etire, couleur, fond = C.mousse, haute }: { haute?: boolean; libelle: string; actif?: boolean; onPress: () => void; etire?: boolean; couleur?: string; fond?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!actif }}
      onPress={onPress}
      style={[s.puce, { backgroundColor: fond }, haute && { minHeight: 62, paddingHorizontal: 6 }, etire && { flex: 1, paddingHorizontal: 4 }, actif && { backgroundColor: couleur ?? C.accent }]}>
      <Text style={[s.puceTexte, actif && { fontFamily: P.gras, color: couleur ? C.foret : C.blanc }]}>{libelle}</Text>
    </Pressable>
  );
}

export const Puces = ({ children }: { children: ReactNode }) => <View style={s.puces}>{children}</View>;
export const Ligne = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[s.ligne, style]}>{children}</View>;
export const Bloc = ({ children, fond = C.mousse, style }: { children: ReactNode; fond?: string; style?: StyleProp<ViewStyle> }) => (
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
    <View style={{ height: hauteur, borderRadius: hauteur / 2, backgroundColor: C.ligne, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(1, ratio)) * 100}%`, height: hauteur, borderRadius: hauteur / 2, backgroundColor: couleur }} />
    </View>
  );
}

/** Graphique en barres simple : une barre par valeur, la dernière en couleur d'accent. */
export function Barres({ valeurs, etiquettes, max, hauteur = 110 }: { valeurs: number[]; etiquettes: string[]; max: number; hauteur?: number }) {
  return (
    <View accessible accessibilityLabel={`Graphique : ${valeurs.join(', ')}`}>
      <View style={{ height: hauteur, flexDirection: 'row', alignItems: 'flex-end', gap: 8, borderBottomWidth: 2, borderColor: C.foret }}>
        {valeurs.map((v, i) => (
          <View key={i} style={{ flex: 1, height: Math.max(2, (v / max) * hauteur), borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: i === valeurs.length - 1 ? C.accent : C.foret }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
        {etiquettes.map((e, i) => <Text key={i} style={[s.discret, { flex: 1, textAlign: 'center', fontSize: 12 }]}>{e}</Text>)}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  contenu: { padding: 20, paddingBottom: BottomTabInset + 40, gap: 18 },
  titre: { color: C.foret, fontFamily: P.noir, letterSpacing: -0.6 },
  texte: { color: C.foret, fontFamily: P.normal, fontSize: 16, lineHeight: 22 },
  discret: { color: C.discret, fontSize: 14, lineHeight: 19, fontFamily: P.demi },
  section: { color: C.foret, fontSize: 22, fontFamily: P.noir, letterSpacing: -0.3, marginTop: 6 },
  bouton: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  accent: { minHeight: 60, borderRadius: 20, backgroundColor: C.accent, borderBottomWidth: 6, borderColor: CARTE.caseEnCoursTranche },
  accentAppuye: { borderBottomWidth: 2, marginTop: 4, minHeight: 56 },
  contour: { minHeight: 50, borderRadius: 17, backgroundColor: C.mousse },
  boutonTexte: { textAlign: 'center', fontSize: 19, fontFamily: P.gras },
  contourTexte: { color: C.foret, fontSize: 15.5 },
  lien: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  lienTexte: { color: C.foret, fontSize: 15, fontFamily: P.demi, textDecorationLine: 'underline', textAlign: 'center' },
  puce: { minHeight: 48, paddingHorizontal: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  puceTexte: { color: C.foret, fontSize: 15, fontFamily: P.demi, textAlign: 'center' },
  puces: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ligne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 52, borderBottomWidth: 1, borderColor: C.ligne },
  bloc: { borderRadius: 22, padding: 18, gap: 8 },
  compteur: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, borderBottomWidth: 1, borderColor: C.ligne },
  compteurValeur: { color: C.foret, fontSize: 18, fontFamily: P.noir, minWidth: 78, textAlign: 'center' },
  rond: { width: 48, height: 48, borderRadius: 16, backgroundColor: C.mousse, alignItems: 'center', justifyContent: 'center' },
  rondTexte: { color: C.foret, fontSize: 24, lineHeight: 28, fontFamily: P.demi },
});
