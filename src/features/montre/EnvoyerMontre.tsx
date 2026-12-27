import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Bloc, Bouton, Discret, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { encoderFit, entrainementPour, lignesMontre, nomFichierFit, type Format, type IdSeance } from '@/core';
import { useApp } from '@/state/store';

import { partagerFichier } from './partager';

/**
 * « Envoyer sur ma montre » : la séance étape par étape, et le fichier .FIT pour une montre Garmin.
 * L'envoi direct par Garmin Connect viendra quand Garmin aura validé l'accès développeur.
 */
export function EnvoyerMontre({ id, format, fermer }: { id: IdSeance; format: Format; fermer: () => void }) {
  const { etat, semainesFaites } = useApp();
  const [message, setMessage] = useState<string | null>(null);
  if (!etat.profil) return null;
  const entrainement = entrainementPour(id, etat.profil, format, semainesFaites);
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

        <Bouton titre="Fichier Garmin (.FIT)" onPress={telecharger} />
        {message ? <Texte style={{ fontFamily: P.gras }}>{message}</Texte> : null}

        <Bloc style={{ gap: 6 }}>
          <Texte style={{ fontFamily: P.gras }}>Mettre la séance sur la montre</Texte>
          <Discret>1. Branche ta montre à l'ordinateur avec son câble USB.</Discret>
          <Discret>2. Ouvre le dossier GARMIN, puis NewFiles.</Discret>
          <Discret>3. Copie le fichier dedans, puis débranche la montre.</Discret>
          <Discret>4. La séance apparaît dans le menu Entraînements de la montre.</Discret>
          <Discret>Depuis le téléphone : envoie-toi le fichier (mail, Drive) pour le copier depuis l'ordinateur.</Discret>
        </Bloc>
        <Bloc>
          <Texte style={{ fontFamily: P.gras }}>Envoi direct par Garmin Connect : bientôt</Texte>
          <Discret>Il faut d'abord que Garmin valide l'accès de Coach Hybride à son programme pour développeurs. Ensuite, un bouton enverra la séance sans câble.</Discret>
        </Bloc>
        <Bouton titre="Fermer" variante="contour" onPress={fermer} />
      </ScrollView>
    </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  fond: { flex: 1, backgroundColor: 'rgba(18,41,31,0.5)', justifyContent: 'flex-end' },
  feuille: { backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 12, paddingBottom: 40, marginTop: 60 },
  rang: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fermerZone: { width: 48, height: 48, marginRight: -10, alignItems: 'center', justifyContent: 'center' },
  fermer: { color: C.discret, fontSize: 20, fontFamily: P.gras },
  pas: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.craie, borderRadius: 14, padding: 12 },
  numero: { color: C.blanc, backgroundColor: C.accent, width: 26, height: 26, borderRadius: 13, textAlign: 'center', lineHeight: 26, fontFamily: P.gras, overflow: 'hidden' },
});
