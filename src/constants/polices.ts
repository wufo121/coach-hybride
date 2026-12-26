import { SofiaSans_500Medium } from '@expo-google-fonts/sofia-sans/500Medium';
import { SofiaSans_700Bold } from '@expo-google-fonts/sofia-sans/700Bold';
import { SofiaSans_800ExtraBold } from '@expo-google-fonts/sofia-sans/800ExtraBold';
import { SofiaSansExtraCondensed_900Black } from '@expo-google-fonts/sofia-sans-extra-condensed/900Black';

/** À charger une fois au démarrage (src/app/_layout.tsx). */
export const FICHIERS_POLICES = { SofiaSans_500Medium, SofiaSans_700Bold, SofiaSans_800ExtraBold, SofiaSansExtraCondensed_900Black };

/**
 * La police de l'app, une famille par graisse : sur téléphone, `fontWeight` ne marche pas avec une police ajoutée.
 * On écrit donc `fontFamily: P.gras`, jamais `fontWeight: '700'`.
 * `noir` est très étroite et très grasse, comme les chiffres d'un dossard : pour les titres et les nombres, en grand.
 */
export const P = {
  normal: 'SofiaSans_500Medium',
  demi: 'SofiaSans_700Bold',
  gras: 'SofiaSans_800ExtraBold',
  noir: 'SofiaSansExtraCondensed_900Black',
} as const;
