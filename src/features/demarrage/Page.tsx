import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Barre, Discret, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';

type Props = { titre: string; aide?: string; /** Où on en est : [écran, total]. */ avance?: [number, number]; retour?: () => void; erreur?: string | null; bas?: ReactNode; children: ReactNode };

/** Un écran de l'inscription : l'avancée en haut, la question, et le bouton toujours visible en bas. */
export function Page({ titre, aide, avance, retour, erreur, bas, children }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.papier, paddingTop: top }}>
      {retour || avance ? (
        <View style={s.haut}>
          {retour ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={retour} style={({ pressed }) => [s.retour, pressed && { opacity: 0.6 }]}>
              <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M15 5l-7 7 7 7" stroke={C.nuit} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
            </Pressable>
          ) : null}
          {avance ? (
            <>
              <View style={{ flex: 1 }}><Barre ratio={avance[0] / avance[1]} hauteur={8} /></View>
              <Discret>{avance[0]} sur {avance[1]}</Discret>
            </>
          ) : null}
        </View>
      ) : null}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.contenu, !retour && !avance && { paddingTop: 32 }]}>
        <View style={{ gap: 6 }}>
          <Titre taille={34}>{titre}</Titre>
          {aide ? <Discret style={{ fontSize: 15.5, lineHeight: 21 }}>{aide}</Discret> : null}
        </View>
        {children}
      </ScrollView>
      {bas || erreur ? (
        <View style={[s.bas, { paddingBottom: Math.max(16, bottom + 8) }]}>
          {erreur ? <Text accessibilityLiveRegion="polite" role="alert" style={s.erreur}>{erreur}</Text> : null}
          {bas}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  haut: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 10, paddingRight: 20, minHeight: 56 },
  retour: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  contenu: { padding: 20, paddingTop: 12, paddingBottom: 28, gap: 18 },
  bas: { paddingHorizontal: 20, paddingTop: 12, gap: 10, borderTopWidth: 1, borderColor: C.ligne, backgroundColor: C.papier },
  erreur: { color: C.nuit, fontFamily: P.gras, fontSize: 15, lineHeight: 20 },
});
