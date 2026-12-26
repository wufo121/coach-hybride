import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ENV } from '@/api/client';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';

/** Petit badge « DEV » tout en haut, pour ne jamais confondre dev et prod. Rien en prod. */
export function BadgeEnv() {
  const { top } = useSafeAreaInsets();
  if (ENV === 'prod') return null;
  return (
    <View pointerEvents="none" style={[s.badge, { top: top + 1 }]}>
      <Text style={s.texte}>DEV</Text>
    </View>
  );
}

const s = StyleSheet.create({
  // Bordure claire : le badge reste visible même sur les écrans à fond accent (fin de séance).
  badge: { position: 'absolute', alignSelf: 'center', backgroundColor: C.accent, borderColor: C.blanc, borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 0 },
  texte: { color: C.blanc, fontSize: 10, fontFamily: P.gras, letterSpacing: 1 },
});
