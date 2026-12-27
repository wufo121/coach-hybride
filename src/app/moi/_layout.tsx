import { Stack } from 'expo-router';

import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';

export const unstable_settings = { initialRouteName: 'index' };

/** L'onglet Moi et ses pages, avec un bouton retour. */
export default function PileMoi() {
  return (
    <Stack screenOptions={{ headerTintColor: C.nuit, headerTitleStyle: { fontFamily: P.gras }, headerStyle: { backgroundColor: C.papier }, headerShadowVisible: false, headerBackTitle: 'Moi' }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: 'Moi' }} />
      <Stack.Screen name="avatar" options={{ title: 'Mon avatar' }} />
      <Stack.Screen name="progres" options={{ title: 'Progrès et records' }} />
      <Stack.Screen name="profil" options={{ title: 'Profil et réglages' }} />
    </Stack>
  );
}
