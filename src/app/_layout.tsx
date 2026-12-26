import { DarkTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StyleSheet, View } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { BadgeEnv } from '@/components/badge-env';
import { Demarrage } from '@/features/demarrage/Demarrage';
import { Ouverture } from '@/features/ouverture/Ouverture';
import { SeanceEnCours } from '@/features/seance/Seance';
import { AppProvider, useApp } from '@/state/store';

SplashScreen.preventAutoHideAsync();

/**
 * Choisit ce qui s'affiche : l'ouverture (relecture du compte), le démarrage, ou les onglets. La séance en cours passe par-dessus les onglets
 * sans les retirer : au retour, on retrouve l'onglet où on était (et la carte peut montrer Kilo qui avance).
 */
function Contenu() {
  const { etat } = useApp();
  if (etat.ouverture !== 'prete') return <Ouverture />;
  if (!etat.profil) return <Demarrage />;
  return (
    <>
      <AppTabs />
      {etat.seanceEnCours ? <View style={StyleSheet.absoluteFill}><SeanceEnCours /></View> : null}
    </>
  );
}

export default function Racine() {
  return (
    <AppProvider>
      <ThemeProvider value={DarkTheme}>
        <AnimatedSplashOverlay />
        <Contenu />
        <BadgeEnv />
      </ThemeProvider>
    </AppProvider>
  );
}
