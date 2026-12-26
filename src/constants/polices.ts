import { BricolageGrotesque_400Regular } from '@expo-google-fonts/bricolage-grotesque/400Regular';
import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';

/** À charger une fois au démarrage (src/app/_layout.tsx). */
export const FICHIERS_POLICES = { BricolageGrotesque_400Regular, BricolageGrotesque_600SemiBold, BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold };

/**
 * La police de l'app, une famille par graisse : sur téléphone, `fontWeight` ne marche pas avec une police ajoutée.
 * On écrit donc `fontFamily: P.gras`, jamais `fontWeight: '700'`.
 */
export const P = {
  normal: 'BricolageGrotesque_400Regular',
  demi: 'BricolageGrotesque_600SemiBold',
  gras: 'BricolageGrotesque_700Bold',
  noir: 'BricolageGrotesque_800ExtraBold',
} as const;
