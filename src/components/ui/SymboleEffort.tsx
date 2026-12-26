import { StyleSheet, Text, View } from 'react-native';

import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';

/** Course = rond bleu, renfo = carré sombre : le même signe partout, pour voir d'un coup d'œil le mélange des deux. */
export function SymboleEffort({ type, fait, taille = 13 }: { type: 'course' | 'force'; fait?: boolean; taille?: number }) {
  return (
    <View style={[s.signe, { width: taille, height: taille, borderRadius: type === 'course' ? taille / 2 : 3, backgroundColor: type === 'course' ? C.accent : C.foret }]}>
      {fait ? <Text style={[s.coche, { fontSize: taille * 0.72, lineHeight: taille }]}>✓</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  signe: { alignItems: 'center', justifyContent: 'center' },
  coche: { color: C.blanc, fontFamily: P.noir },
});
