import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';

// Les champs de formulaire : un nombre à taper, une case à cocher, un grand choix.

type NombreProps = {
  libelle: string; unite: string; valeur: number | null; onValeur: (v: number | null) => void;
  exemple?: string; /** Quand on quitte le champ. */ onFin?: () => void;
};
/** Un nombre entier qu'on tape directement. Toute la ligne ouvre le clavier. */
export function ChampNombre({ libelle, unite, valeur, onValeur, exemple, onFin }: NombreProps) {
  const [actif, setActif] = useState(false);
  return (
    <View style={[s.ligne, actif && { borderColor: C.accent }]}>
      <Text style={s.libelle}>{libelle}</Text>
      <TextInput
        accessibilityLabel={`${libelle}, en ${unite}`}
        style={s.nombre} value={valeur === null ? '' : String(valeur)} placeholder={exemple ?? '–'} placeholderTextColor="#A3A5C4"
        keyboardType="number-pad" inputMode="numeric" maxLength={3} selectTextOnFocus returnKeyType="done"
        onChangeText={(t) => { const chiffres = t.replace(/\D/g, ''); onValeur(chiffres ? Number(chiffres) : null); }}
        onFocus={() => setActif(true)} onBlur={() => { setActif(false); onFin?.(); }} onSubmitEditing={onFin}
      />
      <Text style={s.unite}>{unite}</Text>
    </View>
  );
}

const Coche = () => <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M4 12.500l5.500 5.500L20 6.500" stroke={C.blanc} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>;

/** Une vraie case à cocher, avec sa phrase. */
export function Case({ libelle, coche, onPress }: { libelle: string; coche: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: coche }} aria-checked={coche} accessibilityLabel={libelle} onPress={onPress} style={({ pressed }) => [s.case, pressed && { opacity: 0.7 }]}>
      <View style={[s.carre, coche && { backgroundColor: C.accent, borderColor: C.accent }]}>{coche ? <Coche /> : null}</View>
      <Text style={s.caseTexte}>{libelle}</Text>
    </Pressable>
  );
}

/** Une réponse sur toute la largeur, avec une précision en dessous. */
export function Choix({ titre, detail, actif, onPress }: { titre: string; detail?: string; actif: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: actif }} aria-checked={actif} onPress={onPress} style={({ pressed }) => [s.choix, actif && { borderColor: C.accent, backgroundColor: C.papier }, pressed && { opacity: 0.7 }]}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.choixTitre}>{titre}</Text>
        {detail ? <Text style={s.choixDetail}>{detail}</Text> : null}
      </View>
      {actif ? <View style={s.rond}><Coche /></View> : null}
    </Pressable>
  );
}

/** Web : pas de cadre noir du navigateur, toute la ligne se colore déjà. */
const SANS_CADRE = { outlineStyle: 'none' } as object;

const s = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 64, borderRadius: 18, borderWidth: 3, borderColor: C.craie, backgroundColor: C.craie, paddingHorizontal: 16 },
  libelle: { flex: 1, color: C.nuit, fontFamily: P.demi, fontSize: 16 },
  nombre: { width: 84, minHeight: 58, color: C.nuit, fontFamily: P.noir, fontSize: 32, textAlign: 'right', padding: 0, ...SANS_CADRE },
  unite: { color: C.discret, fontFamily: P.demi, fontSize: 15, minWidth: 34 },
  case: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, minHeight: 48, paddingVertical: 8 },
  carre: { width: 28, height: 28, borderRadius: 8, borderWidth: 2.5, borderColor: C.nuit, backgroundColor: C.papier, alignItems: 'center', justifyContent: 'center' },
  caseTexte: { flex: 1, color: C.nuit, fontFamily: P.demi, fontSize: 16, lineHeight: 22, paddingTop: 3 },
  choix: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, borderRadius: 20, borderWidth: 3, borderColor: C.craie, backgroundColor: C.craie, paddingHorizontal: 18, paddingVertical: 12 },
  choixTitre: { color: C.nuit, fontFamily: P.gras, fontSize: 17.5, lineHeight: 23 },
  choixDetail: { color: C.discret, fontFamily: P.demi, fontSize: 14, lineHeight: 19 },
  rond: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
});
