import { Image } from 'expo-image';
import { View } from 'react-native';

import { Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { PARCOURS } from '@/constants/images';
import type { EtatRavito } from '@/core';

import { Flotte } from './Animations';

/** Le stand du ravito. `u` : une unité du studio, en points. `allume` : la guirlande brille. `avenir` : ouvert, guirlande éteinte. `eteint` : une case a été sautée. */
export function DessinRavito({ etat, u }: { etat: EtatRavito; u: number }) {
  return <Image source={{ allume: PARCOURS.ravitoAllume, avenir: PARCOURS.ravitoAvenir, eteint: PARCOURS.ravitoEteint }[etat]} style={{ width: 5.2 * u, height: 4.7125 * u }} contentFit="contain" />;
}

/** Le ravito au bout d'une semaine : il enjambe la route. (x, y) = le milieu de la route, à ses pieds. `cadeau` : une pièce à gagner ici. */
export function Ravito({ x, y, u, etat, semaine, cadeau }: { cadeau: boolean; x: number; y: number; u: number; etat: EtatRavito; semaine: number }) {
  return (
    <View
      pointerEvents="none" accessible accessibilityRole="image"
      accessibilityLabel={`Ravito de la semaine ${semaine + 1}, ${etat === 'allume' ? 'allumé' : etat === 'eteint' ? 'atteint, resté éteint' : 'à atteindre'}${cadeau ? ', une pièce pour ton avatar à gagner' : ''}`}
      style={{ position: 'absolute', left: x - 2.6 * u, top: y - 3.97 * u }}>
      <DessinRavito etat={etat} u={u} />
      {cadeau ? <View style={{ position: 'absolute', left: -0.55 * u, top: 2.75 * u }}><Flotte amplitude={6} duree={2200}><Image source={PARCOURS.cadeau} style={{ width: 1.9 * u, height: 1.805 * u }} contentFit="contain" /></Flotte></View> : null}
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

/** Le panneau à l'entrée d'un décor. (x, y) = le milieu de ses pieds. */
export function Panneau({ nom, x, y, u }: { nom: string; x: number; y: number; u: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - 1.4 * u, top: y - 2.41 * u, width: 2.8 * u, height: 2.545 * u }}>
      <Image source={PARCOURS.panneau} contentFit="contain" style={{ width: 2.8 * u, height: 2.545 * u }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0.14 * u, height: 0.92 * u, alignItems: 'center', justifyContent: 'center' }}>
        <Titre taille={0.62 * u} style={{ color: C.blanc }}>{nom}</Titre>
      </View>
    </View>
  );
}
