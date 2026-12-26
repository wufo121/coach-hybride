import { ActivityIndicator, View } from 'react-native';

import { Bouton, Discret, Ecran, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { Connexion } from '@/features/compte/Connexion';
import { useApp } from '@/state/store';

/** Avant les onglets : on relit le compte, ou on explique pourquoi on n'y arrive pas. Jamais d'impasse. */
export function Ouverture() {
  const { etat, rouvrir, continuerSansCompte } = useApp();

  if (etat.ouverture === 'chargement') {
    return (
      <View accessibilityLabel="Chargement de tes données" style={{ flex: 1, backgroundColor: C.papier, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <ActivityIndicator color={C.nuit} size="large" />
        <Discret>On retrouve ta place sur la route…</Discret>
      </View>
    );
  }

  const expiree = etat.ouverture === 'expiree';
  return (
    <Ecran>
      <Titre>{expiree ? 'Reconnecte-toi' : 'Serveur injoignable'}</Titre>
      <Texte>
        {expiree
          ? 'Ta session a expiré. Tes données sont toujours sur le serveur.'
          : 'Impossible de relire tes données pour le moment. Tu es toujours connecté : vérifie ta connexion, puis réessaie.'}
      </Texte>
      {expiree ? <Connexion /> : <Bouton titre="Réessayer" onPress={rouvrir} />}
      <Bouton titre="Continuer sans compte" variante="contour" onPress={continuerSansCompte} />
      <Discret>Sans compte, tu repars d'un profil vide et rien n'est enregistré. Ton compte ne change pas.</Discret>
    </Ecran>
  );
}
