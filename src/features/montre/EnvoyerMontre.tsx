import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Bloc, Bouton, Discret, Lien, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { FEUILLE_CENTREE } from '@/constants/theme';
import { encoderFit, entrainementPour, lignesMontre, nomFichierFit, type Format, type IdSeance } from '@/core';
import { useApp } from '@/state/store';

import { partagerFichier } from './partager';

/**
 * La séance étape par étape, à recopier sur sa montre. Le fichier .FIT pour Garmin est replié en bas : il demande un câble USB.
 * L'envoi direct par Garmin Connect viendra quand Garmin aura validé l'accès développeur.
 */
export function EnvoyerMontre({ id, format, fermer }: { id: IdSeance; format: Format; fermer: () => void }) {
  const { etat } = useApp();
  const [message, setMessage] = useState<string | null>(null);
  const [fichier, setFichier] = useState(false);
  if (!etat.profil) return null;
  const entrainement = entrainementPour(id, etat.profil, format);
  const nom = nomFichierFit(entrainement);

  const telecharger = async () => {
    try {
      await partagerFichier(nom, encoderFit(entrainement));
      setMessage(`Fichier prêt : ${nom}`);
    } catch {
      setMessage('Impossible de créer le fichier. Réessaie.');
    }
  };

  return (
    <Modal transparent animationType="slide" onRequestClose={fermer}>
    <View style={s.fond}>
      <ScrollView contentContainerStyle={s.feuille}>
        <View style={s.rang}>
          <Titre taille={28}>Sur ta montre</Titre>
          <Pressable accessibilityRole="button" accessibilityLabel="Fermer" onPress={fermer} style={s.fermerZone}><Text style={s.fermer}>✕</Text></Pressable>
        </View>
        <Texte style={{ fontFamily: P.gras }}>{entrainement.nom}</Texte>

        {lignesMontre(entrainement).map((l, i) => (
          <View key={i} style={s.pas}>
            <Text style={s.numero}>{i + 1}</Text>
            <Texte style={{ flex: 1 }}>{l}</Texte>
          </View>
        ))}
        <Discret>Les zones suivent les zones cardio réglées sur ta montre.</Discret>

        <Bouton titre="Fermer" onPress={fermer} />
        {fichier ? (
          <Bloc fond={C.papier} style={{ gap: 6, borderWidth: 1, borderColor: C.ligne }}>
            <Texte style={{ fontFamily: P.gras }}>Fichier pour montre Garmin</Texte>
            <Discret>Il faut un ordinateur et le câble USB de la montre. L'envoi sans câble viendra quand Garmin aura donné son accord.</Discret>
            <Discret>1. Crée le fichier avec le bouton ci-dessous.</Discret>
            <Discret>2. Branche la montre, ouvre son dossier GARMIN, puis NewFiles.</Discret>
            <Discret>3. Copie le fichier dedans et débranche : la séance est dans le menu Entraînements.</Discret>
            <Bouton titre="Créer le fichier .FIT" variante="contour" onPress={telecharger} />
            {message ? <Texte style={{ fontFamily: P.gras }}>{message}</Texte> : null}
          </Bloc>
        ) : <Lien titre="J'ai une Garmin et un câble USB" onPress={() => setFichier(true)} />}
      </ScrollView>
    </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  fond: { flex: 1, backgroundColor: 'rgba(18,41,31,0.5)', justifyContent: 'flex-end' },
  feuille: { ...FEUILLE_CENTREE, backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 12, paddingBottom: 40, marginTop: 60 },
  rang: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fermerZone: { width: 48, height: 48, marginRight: -10, alignItems: 'center', justifyContent: 'center' },
  fermer: { color: C.discret, fontSize: 20, fontFamily: P.gras },
  pas: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.craie, borderRadius: 14, padding: 12 },
  numero: { color: C.blanc, backgroundColor: C.accent, width: 26, height: 26, borderRadius: 13, textAlign: 'center', lineHeight: 26, fontFamily: P.gras, overflow: 'hidden' },
});
