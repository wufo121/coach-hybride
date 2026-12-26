import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Humeur } from '@/components/ui/Kilo';
import { C, CARTE, FEU } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { BottomTabInset } from '@/constants/theme';
import { pluriel } from '@/core';
import { Carte } from '@/features/carte/Carte';
import { FormulaireObjectif } from '@/features/objectifs/FormulaireObjectif';
import { useApp } from '@/state/store';

import { Feuille } from './Feuille';

/** L'accueil : le sentier en plein écran, le feu et l'objectif en haut, la séance du jour dans la feuille du bas. */
export function Sentier() {
  const app = useApp();
  const { etat, feu, prochain } = app;
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [hauteurFeuille, setHauteurFeuille] = useState(300);
  const [objectifs, setObjectifs] = useState(false);

  const repos = app.enPause || etat.repos || !!app.feuRouge || !!app.blocage;
  const humeur: Humeur = repos ? 'dort' : etat.faitsAujourdhui.length ? 'content' : 'calme';
  const lancer = () => {
    if (app.modeDev && !feu) return app.demarrerCaseDev();
    if (!etat.repos) app.demarrerSeance();
  };
  // La barre d'onglets passe par-dessus la feuille sur iPhone et sur le web ; sur Android elle est déjà déduite.
  const bas = Platform.select({ ios: bottom > 45 ? bottom : bottom + BottomTabInset, web: BottomTabInset }) ?? 0;

  return (
    <View style={{ flex: 1 }}>
      <Carte basCache={hauteurFeuille} humeur={humeur} onLancer={lancer} />

      <View pointerEvents="box-none" style={[s.haut, { top: top + 14 }]}>
        {feu && !app.enPause ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Feu ${feu.niveau}, ${feu.raison}. Refaire le check-in`} onPress={app.refaireCheckIn}
            style={({ pressed }) => [s.jeton, { backgroundColor: FEU[feu.niveau].fond, borderColor: FEU[feu.niveau].tranche }, pressed && s.appuye]}>
            <Text style={s.jetonTitre}>Feu {feu.niveau}  ↻</Text>
            <Text numberOfLines={1} style={s.jetonDetail}>{feu.raison}</Text>
          </Pressable>
        ) : <View />}
        <Pressable accessibilityRole="button" accessibilityLabel={prochain ? `Objectif ${prochain.libelle}, dans ${pluriel(prochain.caseCible - etat.caseActuelle, 'case')}. Voir les objectifs` : 'Ajouter un objectif'}
          onPress={() => setObjectifs(true)} style={({ pressed }) => [s.jeton, { flexShrink: 0, maxWidth: '55%', backgroundColor: C.objectif, borderColor: CARTE.caseObjectifTranche }, pressed && s.appuye]}>
          <Text numberOfLines={1} style={s.jetonTitre}>{prochain ? prochain.libelle : 'Objectif'}</Text>
          <Text numberOfLines={1} style={s.jetonDetail}>{prochain ? (prochain.caseCible > etat.caseActuelle ? `dans ${pluriel(prochain.caseCible - etat.caseActuelle, 'case')}` : 'c\'est maintenant !') : 'en ajouter un'}</Text>
        </Pressable>
      </View>

      <View style={[s.feuille, { maxHeight: height * 0.68 }]} onLayout={(e) => setHauteurFeuille(Math.round(e.nativeEvent.layout.height))}>
        <ScrollView bounces={false} contentInsetAdjustmentBehavior="never" keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingTop: 20, paddingBottom: bas + 16 }}>
          <Feuille />
        </ScrollView>
      </View>
      {objectifs ? <FormulaireObjectif fermer={() => setObjectifs(false)} /> : null}
    </View>
  );
}

const s = StyleSheet.create({
  haut: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  jeton: { flexShrink: 1, minHeight: 52, justifyContent: 'center', borderRadius: 18, borderBottomWidth: 5, paddingHorizontal: 14, paddingTop: 5, paddingBottom: 3 },
  appuye: { borderBottomWidth: 2, marginTop: 3, minHeight: 49 },
  jetonTitre: { color: C.encre, fontSize: 15.5, lineHeight: 19, fontFamily: P.noir },
  jetonDetail: { color: C.encre, fontSize: 13, lineHeight: 17, fontFamily: P.demi },
  feuille: {
    position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden',
  },
});
