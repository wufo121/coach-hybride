import { StyleSheet, Text, View } from 'react-native';

import { C } from '@/constants/couleurs';

/**
 * Kilo, la mascotte haltère, dessinée avec des formes simples. `dort` ferme ses yeux.
 * Les disques sont toujours noirs, avec un fin contour clair : Kilo a la même tête sur fond sombre et sur la carte.
 */
export function Kilo({ taille = 72, dort = false }: { taille?: number; dort?: boolean }) {
  const u = taille / 120; // l'unité : le dessin fait 120 × 84
  const plaque = (left: number, top: number, w: number, h: number) => (
    <View style={{ position: 'absolute', left: left * u, top: top * u, width: w * u, height: h * u, borderRadius: 5 * u, backgroundColor: C.encre, borderWidth: Math.max(1, 1.6 * u), borderColor: 'rgba(255,255,255,0.85)' }} />
  );
  return (
    <View accessible accessibilityLabel="Kilo, la mascotte" style={{ width: taille, height: 84 * u }}>
      {plaque(18, 34, 84, 12)}
      {plaque(6, 14, 16, 52)}
      {plaque(24, 22, 10, 36)}
      {plaque(98, 14, 16, 52)}
      {plaque(86, 22, 10, 36)}
      {plaque(46, 60, 8, 16)}
      {plaque(66, 60, 8, 16)}
      <View style={{ position: 'absolute', left: 38 * u, top: 16 * u, width: 44 * u, height: 46 * u, borderRadius: 15 * u, backgroundColor: C.accent, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 5 * u, marginTop: 13 * u }}>
          {[0, 1].map((i) => (
            <View key={i} style={{ width: 12 * u, height: dort ? 3 * u : 12 * u, marginTop: dort ? 5 * u : 0, borderRadius: 6 * u, backgroundColor: C.blanc, alignItems: 'center', justifyContent: 'center' }}>
              {dort ? null : <View style={{ width: 5 * u, height: 5 * u, borderRadius: 3 * u, backgroundColor: C.encre }} />}
            </View>
          ))}
        </View>
        <View style={{ width: 16 * u, height: dort ? 3 * u : 8 * u, marginTop: 5 * u, borderBottomLeftRadius: 8 * u, borderBottomRightRadius: 8 * u, borderTopLeftRadius: dort ? 8 * u : 0, borderTopRightRadius: dort ? 8 * u : 0, backgroundColor: C.blanc }} />
      </View>
    </View>
  );
}

/** Kilo qui parle dans une bulle. */
export function KiloDit({ texte, dort }: { texte: string; dort?: boolean }) {
  return (
    <View style={s.rang}>
      <Kilo taille={66} dort={dort} />
      <View style={s.bulle}><Text style={s.bulleTexte}>{texte}</Text></View>
    </View>
  );
}

const s = StyleSheet.create({
  rang: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  bulle: { flex: 1, backgroundColor: C.blanc, borderRadius: 18, padding: 12 },
  bulleTexte: { color: C.encre, fontSize: 15, fontWeight: '600', lineHeight: 20 },
});
