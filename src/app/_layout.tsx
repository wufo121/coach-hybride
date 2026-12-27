import { DefaultTheme, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { BadgeEnv } from '@/components/badge-env';
import { C } from '@/constants/couleurs';
import { FICHIERS_POLICES } from '@/constants/polices';
import { Demarrage } from '@/features/demarrage/Demarrage';
import { Ouverture } from '@/features/ouverture/Ouverture';
import { SeanceEnCours } from '@/features/seance/Seance';
import { AppProvider, useApp } from '@/state/store';

SplashScreen.preventAutoHideAsync();

/**
 * Choisit ce qui s'affiche : l'ouverture (relecture du compte), le démarrage, ou les onglets. La séance en cours passe par-dessus les onglets
 * sans les retirer : au retour, on retrouve l'onglet où on était (et le parcours peut montrer l'avatar qui avance).
 */
function Contenu() {
  const { etat } = useApp();
  if (etat.ouverture !== 'prete') return <Ouverture />;
  if (!etat.profil || etat.planARevoir) return <Demarrage />;
  return (
    <>
      <AppTabs />
      {etat.seanceEnCours ? <View style={StyleSheet.absoluteFill}><SeanceEnCours /></View> : null}
    </>
  );
}

const THEME = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: C.papier, card: C.papier, text: C.nuit, primary: C.accent } };

export default function Racine() {
  // Si la police ne se charge pas, l'app s'ouvre quand même avec celle du téléphone.
  const [policePrete, erreurPolice] = useFonts(FICHIERS_POLICES);
  if (!policePrete && !erreurPolice) return null;
  return (
    <AppProvider>
      <ThemeProvider value={THEME}>
        <StatusBar style="dark" />
        <AnimatedSplashOverlay />
        <Contenu />
        <BadgeEnv />
      </ThemeProvider>
    </AppProvider>
  );
}
