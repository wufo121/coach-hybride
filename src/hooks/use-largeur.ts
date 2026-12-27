import { Platform, useWindowDimensions } from 'react-native';

import { LARGEUR_APP } from '@/constants/theme';

/** La largeur de l'app : celle de l'écran, ou celle de la colonne centrale sur ordinateur (voir _layout.tsx). */
export function useLargeur(): number {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' ? Math.min(width, LARGEUR_APP) : width;
}
