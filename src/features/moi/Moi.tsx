import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Barre, Discret, Texte, Titre } from '@/components/ui';
import { Embleme } from '@/components/ui/Embleme';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { BottomTabInset } from '@/constants/theme';
import { avancement, LEGENDE, PALIERS, pluriel, prochainObjectif, rangPour, ravitosAllumes, rythme, seancesPourMonter } from '@/core';
import { Flotte } from '@/features/carte/Animations';
import { FormulaireObjectif } from '@/features/objectifs/FormulaireObjectif';
import { useProgres } from '@/features/progression/useProgres';
import { useApp } from '@/state/store';

/** Onglet Moi : où j'en suis (rang, objectif, ravitos, série, rythme), puis les détails et les réglages. */
export function Moi() {
  const { etat, casesParSemaine } = useApp();
  const p = useProgres();
  const { width } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const [objectifs, setObjectifs] = useState(false);
  const rang = rangPour(p.points);
  const objectif = prochainObjectif(etat.objectifs, p.caseActuelle);
  const ravitos = ravitosAllumes(casesParSemaine, p.caseActuelle, p.casesSautees);
  const parSeance = p.historique.length ? p.historique.reduce((a, h) => a + h.points, 0) / p.historique.length : 250;
  const chiffres = [
    [String(ravitos), ravitos > 1 ? 'ravitos allumés' : 'ravito allumé'],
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
        <View style={[s.vitrine, { paddingTop: top + 26 }]}>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs><RadialGradient id="projecteur" cx="72%" cy="42%" r="70%"><Stop offset="0" stopColor="#5B4BE0" /><Stop offset="1" stopColor={C.nuit} /></RadialGradient></Defs>
            <Rect width="100%" height="100%" fill="url(#projecteur)" />
          </Svg>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={s.points}>{p.points.toLocaleString('fr-FR')} points{p.demo ? ' (démo)' : ''}</Text>
              <Titre taille={50} style={{ color: C.blanc }}>{rang.nom}</Titre>
              <Text style={s.points}>{rang.prochain ? `${rang.prochain} dans ${pluriel(seancesPourMonter(rang.reste, parSeance), 'séance')} environ` : 'Le dernier disque. Respect.'}</Text>
            </View>
            <View style={{ width: width * 0.44, height: width * 0.44, maxWidth: 260, maxHeight: 260, marginRight: -26 }}><Flotte><Embleme palier={rang.palier} taille={Math.min(260, width * 0.44)} /></Flotte></View>
          </View>
          {/* Tous les disques à gagner : ceux du chemin déjà fait sont éclairés. */}
          <View style={s.rangee} accessible accessibilityLabel={`Rang ${rang.palier + 1} sur ${PALIERS.length + 1}`}>
            {[...PALIERS, LEGENDE].map((nom, i) => (
              <View key={nom} style={{ alignItems: 'center', flex: 1, opacity: i <= rang.palier ? 1 : 0.38 }}>
                <Embleme palier={i} taille={40} />
                <Text numberOfLines={1} style={[s.nomRang, i === rang.palier && { color: C.blanc }]}>{nom}</Text>
              </View>
            ))}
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
  vitrine: { backgroundColor: C.nuit, paddingHorizontal: 20, paddingBottom: 50, gap: 14, overflow: 'hidden' },
  points: { color: '#C9CBF2', fontFamily: P.demi, fontSize: 15, lineHeight: 20 },
  rangee: { flexDirection: 'row', marginHorizontal: -8 },
  nomRang: { color: '#C9CBF2', fontFamily: P.demi, fontSize: 11.5, lineHeight: 16 },
  feuille: { marginTop: -28, backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 24, gap: 16 },
  ligne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  chiffre: { flex: 1, backgroundColor: C.craie, borderRadius: 20, padding: 14 },
  rythme: { minHeight: 56, backgroundColor: C.craie, borderRadius: 20, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  rythmeTexte: { color: C.nuit, fontFamily: P.noir, fontSize: 26, lineHeight: 28, flexShrink: 1, textAlign: 'right' },
  lien: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.ligne },
  lienTexte: { color: C.nuit, fontFamily: P.gras, fontSize: 17 },
});
