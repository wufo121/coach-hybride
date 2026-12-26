import { Image } from 'expo-image';
import { Text, View } from 'react-native';

import { Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { PARCOURS } from '@/constants/images';
import { Flotte } from './Animations';

/** Le stand du ravito. `u` : une unité du studio, en points. `atteint` : la guirlande brille. */
export function DessinRavito({ atteint, u }: { atteint: boolean; u: number }) {
  return <Image source={atteint ? PARCOURS.ravitoAllume : PARCOURS.ravitoAvenir} style={{ width: 5.2 * u, height: 4.7125 * u }} contentFit="contain" />;
}

/** Le ravito, toutes les 100 bornes : il enjambe la route. (x, y) = le milieu de la route, à ses pieds. `cadeau` : une pièce à gagner ici. */
export function Ravito({ x, y, u, atteint, borne, cadeau }: { x: number; y: number; u: number; atteint: boolean; borne: number; cadeau: boolean }) {
  return (
    <View
      pointerEvents="none" accessible accessibilityRole="image"
      accessibilityLabel={`Ravito de la borne ${borne}, ${atteint ? 'atteint' : 'à atteindre'}${cadeau ? ', une pièce pour ton avatar à gagner' : ''}`}
      style={{ position: 'absolute', left: x - 2.6 * u, top: y - 3.97 * u }}>
      <DessinRavito atteint={atteint} u={u} />
      {cadeau ? <View style={{ position: 'absolute', left: -0.55 * u, top: 2.75 * u }}><Flotte amplitude={6} duree={2200}><Image source={PARCOURS.cadeau} style={{ width: 1.9 * u, height: 1.805 * u }} contentFit="contain" /></Flotte></View> : null}
    </View>
  );
}

/** La porte d'une ville-étape, avec le nom de l'objectif sur sa banderole. `atteinte` : la ville est en fête. */
export function DessinVille({ nom, u, atteinte }: { nom: string; u: number; atteinte: boolean }) {
  return (
    <View style={{ width: 10.8 * u, height: 7.6 * u }}>
      <Image source={atteinte ? PARCOURS.villeAtteinte : PARCOURS.villeAvenir} contentFit="contain" style={{ width: 10.8 * u, height: 7.6 * u }} />
      <View style={{ position: 'absolute', left: 3 * u, top: 2.54 * u, width: 4.8 * u, height: 1.04 * u, alignItems: 'center', justifyContent: 'center' }}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: C.nuit, fontFamily: P.noir, textAlign: 'center', fontSize: Math.min(0.8, 9.6 / nom.length) * u, lineHeight: 0.95 * u }}>{nom}</Text>
      </View>
    </View>
  );
}

/** Une ville-étape sur la route. (x, y) = le milieu de la route, au pied de la porte. */
export function VilleEtape({ nom, x, y, u, atteinte }: { nom: string; x: number; y: number; u: number; atteinte: boolean }) {
  return (
    <View pointerEvents="none" accessible accessibilityRole="image" accessibilityLabel={`Ville-étape, objectif ${nom}, ${atteinte ? 'atteint' : 'à atteindre'}`} style={{ position: 'absolute', left: x - 5.4 * u, top: y - 6.4 * u }}>
      <DessinVille nom={nom} u={u} atteinte={atteinte} />
    </View>
  );
}

/** Une borne au bord de la route, avec son numéro. (x, y) = son pied. */
export function Borne({ numero, x, y, u }: { numero: number; x: number; y: number; u: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - 0.6 * u, top: y - 1.38 * u, width: 1.2 * u, height: 1.5 * u }}>
      <Image source={PARCOURS.borne} contentFit="contain" style={{ width: 1.2 * u, height: 1.5 * u }} />
      <Text style={{ position: 'absolute', left: 0, width: 1.1 * u, top: 0.64 * u, textAlign: 'center', color: C.nuit, fontFamily: P.noir, fontSize: (numero > 999 ? 0.48 : 0.62) * u, lineHeight: 0.66 * u }}>{numero}</Text>
    </View>
  );
}

/** Le panneau à l'entrée d'un décor. (x, y) = le milieu de ses pieds. */
export function Panneau({ nom, x, y, u }: { nom: string; x: number; y: number; u: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - 1.4 * u, top: y - 2.41 * u, width: 2.8 * u, height: 2.545 * u }}>
      <Image source={PARCOURS.panneau} contentFit="contain" style={{ width: 2.8 * u, height: 2.545 * u }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0.14 * u, height: 0.92 * u, alignItems: 'center', justifyContent: 'center' }}>
        <Titre taille={Math.min(0.62, 5.6 / nom.length) * u} style={{ color: C.blanc }}>{nom}</Titre>
      </View>
    </View>
  );
}
