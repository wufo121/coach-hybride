import { Image } from 'expo-image';

import { RANGS } from '@/constants/images';

/** L'emblème d'un rang : un disque dont la matière change, de la gomme à la légende. */
export function Embleme({ palier, taille = 64 }: { palier: number; taille?: number }) {
  return <Image source={RANGS[Math.min(palier, RANGS.length - 1)]} style={{ width: taille, height: taille }} contentFit="contain" accessibilityLabel="Disque du rang" />;
}
