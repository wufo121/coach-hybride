import { Image } from 'expo-image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';

import { ImageParImage, Kilo, PIEDS, useMouvementReduit, type Humeur } from '@/components/ui/Kilo';
import { FOULEE, PARCOURS } from '@/constants/images';

// Les animations du parcours. Aucune ne touche à l'état de l'app.
const natif = Platform.OS !== 'web';

/** Une valeur qui va de 0 à 1 puis revient à 0, en boucle. `aller` : seulement 0 → 1, puis repart de 0. */
export function useBoucle(duree: number, { delai = 0, aller = false } = {}) {
  const v = useRef(new Animated.Value(0)).current;
  const reduit = useMouvementReduit();
  useEffect(() => {
    if (reduit) return;
    const vers = (a: number, d: number) => Animated.timing(v, { toValue: a, duration: d, easing: aller ? Easing.linear : Easing.inOut(Easing.sin), useNativeDriver: natif });
    const boucle = Animated.loop(aller ? vers(1, duree) : Animated.sequence([vers(1, duree / 2), vers(0, duree / 2)]));
    const id = setTimeout(() => boucle.start(), delai);
    return () => { clearTimeout(id); boucle.stop(); };
  }, [v, duree, delai, aller, reduit]);
  return v;
}

/** L'indice d'image d'une animation image par image : 0, 1, … n - 1, 0… Immobile si `actif` est faux. */
export function useImages(n: number, parSeconde: number, actif = true) {
  const [i, setI] = useState(0);
  const reduit = useMouvementReduit();
  useEffect(() => {
    if (!actif || reduit) return;
    const id = setInterval(() => setI((x) => (x + 1) % n), 1000 / parSeconde);
    return () => clearInterval(id);
  }, [n, parSeconde, actif, reduit]);
  return i;
}

/** Un anneau couché sur la piste qui s'agrandit et s'efface : « c'est ici ». `taille` : largeur de la case. */
export function Pulsation({ taille, couleur }: { taille: number; couleur: string }) {
  const v = useBoucle(1700, { aller: true });
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', width: taille, height: taille, borderRadius: taille / 2, borderWidth: 5, borderColor: couleur,
      opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] }),
      transform: [{ scaleY: 0.77 }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.6] }) }],
    }} />
  );
}

/** Fait flotter son contenu de haut en bas. */
export function Flotte({ children, amplitude = 7, duree = 3200 }: { children: ReactNode; amplitude?: number; duree?: number }) {
  const v = useBoucle(duree);
  return <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -amplitude] }) }] }}>{children}</Animated.View>;
}

/** Un nuage qui traverse le ciel. */
export function NuageVolant({ largeur, y, duree, delai, taille }: { largeur: number; y: number; duree: number; delai: number; taille: number }) {
  const v = useBoucle(duree, { delai, aller: true });
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', top: y, left: 0, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-taille - 10, largeur + 10] }) }] }}>
      <Image source={PARCOURS.nuage} style={{ width: taille, height: taille * 0.567 }} contentFit="contain" />
    </Animated.View>
  );
}

const ETAPES = 12; // points de passage entre deux cases, pour suivre la courbe de la piste

/**
 * Kilo sur sa case. Quand `numero` change, il court le long de la piste jusqu'à la nouvelle case, puis il fête ça un instant.
 * `x` et `y` donnent la position de la piste à la case t (décimal accepté).
 */
export function KiloSurLaPiste({ numero, x, y, taille, humeur }: { numero: number; x: (t: number) => number; y: (t: number) => number; taille: number; humeur: Humeur }) {
  const [trajet, setTrajet] = useState({ de: numero, a: numero });
  const [etat, setEtat] = useState<'pose' | 'court' | 'fete'>('pose');
  const v = useRef(new Animated.Value(1)).current;
  const image = useImages(FOULEE.length, 14, etat === 'court');

  useEffect(() => {
    if (numero === trajet.a) return;
    v.setValue(0);
    setTrajet({ de: trajet.a, a: numero });
    setEtat('court');
    Animated.timing(v, { toValue: 1, duration: 1700, easing: Easing.inOut(Easing.quad), useNativeDriver: natif }).start(() => setEtat('fete'));
  }, [numero]);
  useEffect(() => {
    if (etat !== 'fete') return;
    const id = setTimeout(() => setEtat('pose'), 1500);
    return () => clearTimeout(id);
  }, [etat]);

  const { de, a } = trajet;
  const pas = Array.from({ length: ETAPES + 1 }, (_, i) => i / ETAPES);
  const passe = pas.map((p) => de + (a - de) * p);
  const versLaGauche = x(a) < x(de);
  const cote = etat === 'court' ? taille * 1.05 : taille;
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', left: -cote / 2, top: -cote * PIEDS,
      transform: [{ translateX: v.interpolate({ inputRange: pas, outputRange: passe.map(x) }) }, { translateY: v.interpolate({ inputRange: pas, outputRange: passe.map(y) }) }],
    }}>
      {etat === 'court'
        ? <View style={{ transform: [{ scaleX: versLaGauche ? -1 : 1 }] }}><ImageParImage images={FOULEE} i={image} largeur={cote} hauteur={cote} /></View>
        : <Kilo taille={cote} humeur={etat === 'fete' ? 'content' : humeur} />}
    </Animated.View>
  );
}
