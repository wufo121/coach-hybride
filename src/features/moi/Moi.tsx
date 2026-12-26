import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Barre, Discret, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { BottomTabInset } from '@/constants/theme';
import { avancement, pluriel, prochainObjectif, rangPour, refugesAllumes, rythme, seancesPourMonter } from '@/core';
import { FormulaireObjectif } from '@/features/objectifs/FormulaireObjectif';
import { useProgres } from '@/features/progression/useProgres';
import { useApp } from '@/state/store';

import { Montagne } from './Montagne';

/** Onglet Moi : où j'en suis (rang, objectif, refuges, série, rythme), puis les détails et les réglages. */
export function Moi() {
  const { etat, casesParSemaine } = useApp();
  const p = useProgres();
  const { width, height } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const [objectifs, setObjectifs] = useState(false);
  const rang = rangPour(p.points);
  const objectif = prochainObjectif(etat.objectifs, p.caseActuelle);
  const refuges = refugesAllumes(casesParSemaine, p.caseActuelle, p.casesSautees);
  const parSeance = p.historique.length ? p.historique.reduce((a, h) => a + h.points, 0) / p.historique.length : 250;
  const chiffres = [
    [String(refuges), refuges > 1 ? 'refuges allumés' : 'refuge allumé'],
    [String(p.suivi.serieJours), p.suivi.serieJours > 1 ? 'jours de suite' : 'jour de suite'],
  ];
  const liens: [string, () => void][] = [
    ['Progrès et records', () => router.push('/moi/progres')],
    ['Objectifs', () => setObjectifs(true)],
    ['Profil et réglages', () => router.push('/moi/profil')],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.papier }}>
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingBottom: BottomTabInset + 40 }}>
        <View style={{ paddingTop: top, backgroundColor: C.ciel }}>
          <Montagne rang={rang} largeur={width} hauteur={Math.max(330, Math.min(460, height * 0.48))} />
          <View style={[s.rang, { top: top + 20 }]}>
            <Titre taille={38}>{rang.nom}</Titre>
            <Texte style={{ fontFamily: P.demi }}>{p.points.toLocaleString('fr-FR')} points{p.demo ? ' (démo)' : ''}</Texte>
            <Discret style={{ color: C.foret }}>{rang.prochain ? `${rang.prochain} dans ${pluriel(seancesPourMonter(rang.reste, parSeance), 'séance')} environ` : 'Tout en haut.'}</Discret>
          </View>
        </View>
        <View style={s.feuille}>
          {objectif ? (
            <View style={{ gap: 8 }}>
              <View style={s.ligne}><Texte style={{ fontFamily: P.gras, flex: 1 }}>{objectif.libelle}</Texte><Discret>case {p.caseActuelle + 1} sur {objectif.caseCible + 1}</Discret></View>
              <Barre ratio={Math.max(0.03, avancement(objectif, p.caseActuelle))} couleur={C.objectif} hauteur={16} />
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {chiffres.map(([valeur, libelle]) => <View key={libelle} style={s.chiffre}><Titre taille={34}>{valeur}</Titre><Discret>{libelle}</Discret></View>)}
          </View>
          <View style={s.rythme}><Discret>Ton rythme</Discret><Text style={s.rythmeTexte}>{p.ratio === null ? 'Visible après une semaine' : rythme(p.ratio)}</Text></View>
          <View>
            {liens.map(([titre, action]) => (
              <Pressable key={titre} accessibilityRole="button" onPress={action} style={({ pressed }) => [s.lien, pressed && { opacity: 0.6 }]}>
                <Text style={s.lienTexte}>{titre}</Text><Svg width={20} height={20} viewBox="0 0 24 24"><Path d="M9 5l7 7-7 7" stroke={C.discret} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
      {objectifs ? <FormulaireObjectif fermer={() => setObjectifs(false)} /> : null}
    </View>
  );
}

const s = StyleSheet.create({
  rang: { position: 'absolute', left: 20, maxWidth: 210, gap: 3 },
  feuille: { marginTop: -28, backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 24, gap: 16 },
  ligne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  chiffre: { flex: 1, backgroundColor: C.mousse, borderRadius: 20, padding: 14 },
  rythme: { minHeight: 56, backgroundColor: C.mousse, borderRadius: 20, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  rythmeTexte: { color: C.foret, fontFamily: P.noir, fontSize: 18, flexShrink: 1, textAlign: 'right' },
  lien: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.ligne },
  lienTexte: { color: C.foret, fontFamily: P.gras, fontSize: 17 },
});
