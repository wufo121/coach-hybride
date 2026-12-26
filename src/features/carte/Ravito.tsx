import { Image } from 'expo-image';
import { View } from 'react-native';

import { PARCOURS } from '@/constants/images';
import type { EtatRavito } from '@/core';

/** Le stand du ravito. `u` : une unité du studio, en points. `allume` : enseigne et guirlande éclairées. */
export function DessinRavito({ allume, u }: { allume: boolean; u: number }) {
  return <Image source={allume ? PARCOURS.ravitoAllume : PARCOURS.ravitoEteint} style={{ width: 5.2 * u, height: 4.7125 * u }} contentFit="contain" />;
}

/** Le ravito au bout d'une semaine : il enjambe la piste. (x, y) = le milieu de la piste, à ses pieds. */
export function Ravito({ x, y, u, etat, semaine }: { x: number; y: number; u: number; etat: EtatRavito; semaine: number }) {
  return (
    <View
      pointerEvents="none" accessible accessibilityRole="image"
      accessibilityLabel={`Ravito de la semaine ${semaine + 1}, ${etat === 'allume' ? 'allumé' : etat === 'eteint' ? 'atteint, resté éteint' : 'à atteindre'}`}
      style={{ position: 'absolute', left: x - 2.6 * u, top: y - 3.97 * u }}>
      <DessinRavito allume={etat === 'allume'} u={u} />
    </View>
  );
}

/** L'arche d'arrivée, sur la case de la course. */
export function Arche({ x, y, u }: { x: number; y: number; u: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - 3 * u, top: y - 4.25 * u }}>
      <Image source={PARCOURS.arche} contentFit="contain" style={{ width: 6 * u, height: 5.05 * u }} />
    </View>
  );
}
