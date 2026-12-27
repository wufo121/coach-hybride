import { router } from 'expo-router';

import { Bouton } from '@/components/ui';
import { BottomTabInset } from '@/constants/theme';
import { View } from 'react-native';

import { Atelier } from './Atelier';

/** La page « Mon avatar » de l'onglet Moi. */
export function MonAvatar() {
  return <Atelier haut={0} bas={<View style={{ paddingBottom: BottomTabInset }}><Bouton titre="C'est moi" onPress={() => router.back()} /></View>} />;
}
