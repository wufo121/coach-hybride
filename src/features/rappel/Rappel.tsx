import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { Bloc, Bouton, Discret, Lien, Puce, Puces, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { useApp } from '@/state/store';

import { annulerRappel, programmerRappel, rappelsDisponibles } from './rappels';

const HEURES = [7, 8, 12, 18, 20];

/** Le choix de l'heure. On ne demande l'autorisation au téléphone qu'une fois l'heure touchée. */
function Choix({ fini }: { fini?: () => void }) {
  const { etat, choisirRappel } = useApp();
  const [message, setMessage] = useState<string | null>(null);
  const actuel = etat.suivi.rappel;
  const choisir = async (heure: number) => {
    const ok = await programmerRappel(heure).catch(() => false);
    if (!ok) return setMessage('Les notifications sont bloquées. Autorise-les dans les réglages du téléphone, puis réessaie.');
    choisirRappel(heure);
    fini?.();
  };
  const refuser = async () => {
    if (typeof actuel === 'number') await annulerRappel().catch(() => undefined);
    choisirRappel('non');
    fini?.();
  };
  return (
    <>
      <Puces>{HEURES.map((h) => <Puce key={h} libelle={`${h} h`} actif={actuel === h} fond={fini ? undefined : C.papier} onPress={() => void choisir(h)} />)}</Puces>
      {message ? <Texte>{message}</Texte> : null}
      <Lien titre={typeof actuel === 'number' ? 'Ne plus me rappeler' : 'Non merci'} onPress={() => void refuser()} />
    </>
  );
}

/** Après la première séance, jamais avant : la personne sait alors à quoi sert le rappel. Une seule fois. */
export function ProposerRappel() {
  const { etat } = useApp();
  if (!rappelsDisponibles || etat.suivi.rappel !== null || !etat.historique.length) return null;
  return (
    <Bloc>
      <Titre taille={22}>Un rappel par jour ?</Titre>
      <Discret>Choisis l'heure. Tu pourras changer dans Moi.</Discret>
      <Choix />
    </Bloc>
  );
}

/** Depuis l'onglet Moi : changer l'heure ou arrêter. */
export function ReglerRappel({ fermer }: { fermer: () => void }) {
  return (
    <Modal transparent animationType="slide" onRequestClose={fermer}>
      <View style={s.fond}>
        <View style={s.feuille}>
          <Titre taille={28}>Rappel du jour</Titre>
          {rappelsDisponibles ? <><Texte>À quelle heure veux-tu que l'app te fasse signe ?</Texte><Choix fini={fermer} /></> : <Texte>Les rappels marchent sur le téléphone, pas dans le navigateur.</Texte>}
          <Bouton titre="Fermer" variante="contour" onPress={fermer} />
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  fond: { flex: 1, backgroundColor: 'rgba(21, 20, 58, 0.55)', justifyContent: 'flex-end' },
  feuille: { backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 40, gap: 14 },
});
