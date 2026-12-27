import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bouton, Lien, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';

import { VOILE } from './Decors';

type Props = {
  titre: string; decor: ReactNode; onQuitter: () => void; children: ReactNode;
  /** La séance est commencée : on demande avant de la perdre. */
  confirmer?: boolean;
  /** Garder ce qui est déjà fait plutôt que tout perdre. */
  onEnregistrer?: () => void;
};

/** L'écran de séance : une scène dessinée en haut, les commandes dans la feuille du bas. */
export function Scene({ titre, decor, onQuitter, confirmer, onEnregistrer, children }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [demande, setDemande] = useState(false);
  const quitter = () => (confirmer ? setDemande(true) : onQuitter());

  // Le bouton retour d'Android fait comme la croix.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const abonnement = BackHandler.addEventListener('hardwareBackPress', () => { quitter(); return true; });
    return () => abonnement.remove();
  });

  return (
    <View style={{ flex: 1, backgroundColor: C.papier }}>
      <View style={{ flex: 1, minHeight: 200, marginBottom: -28 }}>
        {decor}
        <View style={[s.entete, { top: top + 14 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Quitter la séance" onPress={quitter} style={({ pressed }) => [s.quitter, pressed && { opacity: 0.7 }]}><Text style={s.quitterTexte}>✕</Text></Pressable>
          <Text numberOfLines={2} style={[s.enteteTexte, VOILE]}>{titre}</Text>
        </View>
      </View>
      <View style={[s.feuille, { maxHeight: height * 0.68 }]}>
        <ScrollView bounces={false} contentContainerStyle={{ padding: 20, paddingTop: 22, paddingBottom: bottom + 10, gap: 14 }}>{children}</ScrollView>
      </View>
      {demande ? (
        <Modal transparent animationType="fade" onRequestClose={() => setDemande(false)}>
          <View style={s.fond}>
            <View style={s.boite}>
              <Titre taille={28}>Quitter la séance ?</Titre>
              <Texte>{onEnregistrer ? 'Tu peux garder ce que tu as déjà fait, ou tout abandonner.' : 'Elle ne sera pas enregistrée, et tu n\'avanceras pas sur la route.'}</Texte>
              <Bouton titre="Continuer la séance" onPress={() => setDemande(false)} />
              {onEnregistrer ? <Bouton titre="Garder ce que j'ai fait" variante="contour" onPress={() => { setDemande(false); onEnregistrer(); }} /> : null}
              <Lien titre="Quitter sans enregistrer" onPress={onQuitter} />
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  entete: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  enteteTexte: { flexShrink: 1, color: C.nuit, fontFamily: P.gras, fontSize: 15 },
  quitter: { width: 48, height: 48, borderRadius: 18, backgroundColor: C.blanc, alignItems: 'center', justifyContent: 'center' },
  quitterTexte: { color: C.nuit, fontFamily: P.gras, fontSize: 18 },
  feuille: { backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  fond: { flex: 1, backgroundColor: 'rgba(21, 20, 58, 0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  boite: { width: '100%', maxWidth: 420, backgroundColor: C.papier, borderRadius: 28, padding: 20, gap: 12 },
});
