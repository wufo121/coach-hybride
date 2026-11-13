import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ENV } from '@/api/client';
import { C } from '@/constants/couleurs';
import { BottomTabInset } from '@/constants/theme';

/** Petit badge « DEV » en bas à gauche, au-dessus des onglets, pour ne jamais confondre dev et prod. Rien en prod. */
export function BadgeEnv() {
  const { bottom } = useSafeAreaInsets();
  if (ENV === 'prod') return null;
  return (
    <View pointerEvents="none" style={[s.badge, { bottom: bottom + BottomTabInset + 6 }]}>
      <Text style={s.texte}>DEV</Text>
    </View>
  );
}

const s = StyleSheet.create({
  // Bordure claire : le badge reste visible même sur les écrans à fond accent (fin de séance).
  badge: { position: 'absolute', left: 8, backgroundColor: C.accent, borderColor: C.blanc, borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  texte: { color: C.blanc, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
});
