import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';

import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import type { Avatar as ChoixAvatar, Geste } from '@/core';
import { useApp } from '@/state/store';

import { dessiner, type Forme, type Pose } from './dessin';
import { GESTES } from './gestes';
import { dessinerObjet } from './objets';
import { CALME_CLIN, FOULEE, POSES, SQUAT, type Humeur } from './poses';

export type { Humeur } from './poses';

const natif = Platform.OS !== 'web';

/** L'image de l'avatar est carrée : 420 de côté, les pieds à cette hauteur (0 = haut, 1 = bas). */
const CADRE = '-210 -379 420 420';
export const PIEDS = 379 / 420;

/** Vrai si le téléphone demande moins d'animations. */
export function useMouvementReduit() {
  const [reduit, setReduit] = useState(false);
  useEffect(() => {
    let actif = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((r) => { if (actif) setReduit(r); });
    return () => { actif = false; };
  }, []);
  return reduit;
}

function Formes({ formes, id }: { formes: Forme[]; id: string }) {
  return formes.map((f, i) => {
    if ('g' in f) {
      const cle = `${id}-${i}`;
      return (
        <G key={i} transform={f.tr} clipPath={f.coupe ? `url(#${cle})` : undefined}>
          {f.coupe ? <Defs><ClipPath id={cle}><Path d={f.coupe} /></ClipPath></Defs> : null}
          <Formes formes={f.g} id={cle} />
        </G>
      );
    }
    return f.d ? <Path key={i} d={f.d} fill={f.f ?? 'none'} stroke={f.t} strokeWidth={f.l} strokeLinecap="round" strokeLinejoin="round" opacity={f.o} /> : null;
  });
}

/** L'avatar dans une pose. `cadre` : la partie visible (x y largeur hauteur), pour un gros plan. */
export const Silhouette = memo(function Silhouette({ avatar, pose, taille, cadre = CADRE }: { avatar: ChoixAvatar; pose: Pose; taille: number; cadre?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const formes = useMemo(() => dessiner(avatar, pose), [avatar, pose]);
  return <Svg width={taille} height={taille} viewBox={cadre}><Formes formes={formes} id={id} /></Svg>;
});

type Props = { taille?: number; humeur?: Humeur; avatar?: ChoixAvatar };

/** L'avatar de la personne, debout. Il cligne des yeux de temps en temps. `avatar` : un autre que le sien (essayage). */
export function Avatar({ taille = 72, humeur = 'calme', avatar }: Props) {
  const { etat } = useApp();
  const [ferme, setFerme] = useState(false);
  useEffect(() => {
    if (humeur !== 'calme') return;
    let fin: ReturnType<typeof setTimeout>;
    const id = setInterval(() => { setFerme(true); fin = setTimeout(() => setFerme(false), 140); }, 3400);
    return () => { clearInterval(id); clearTimeout(fin); setFerme(false); };
  }, [humeur]);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Ton avatar" style={{ width: taille, height: taille }}>
      <Silhouette avatar={avatar ?? etat.avatar} pose={humeur === 'calme' && ferme ? CALME_CLIN : POSES[humeur]} taille={taille} />
    </View>
  );
}

/** Une image de la course (0 à 7) ou du squat (0 debout, 5 en bas). */
export function AvatarEnMouvement({ geste, image, taille }: { geste: 'course' | 'squat'; image: number; taille: number }) {
  const { etat } = useApp();
  return <Silhouette avatar={etat.avatar} pose={(geste === 'course' ? FOULEE : SQUAT)[image]} taille={taille} />;
}

/** Ce qu'on ne tient pas quand l'exercice se fait sans charge. */
const CHARGES = ['haltere', 'kettlebell', 'disque'];

/** Une image d'un exercice, avec son matériel. `image` : la place dans la suite d'images du geste. `libre` : sans charge. */
export function AvatarGeste({ geste, image, taille, libre }: { libre?: boolean; geste: Exclude<Geste, 'squat'>; image: number; taille: number }) {
  const { etat } = useApp();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { images, suite } = GESTES[geste];
  const n = suite[image % suite.length];
  const formes = useMemo(() => {
    const { pose, rot, dx, dy, objets: tous } = images[n];
    const objets = libre ? tous.filter((o) => !CHARGES.includes(o.forme)) : tous;
    return [
      ...objets.filter((o) => !o.devant).flatMap(dessinerObjet),
      { g: dessiner(etat.avatar, pose), tr: `translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${rot.toFixed(1)})` },
      ...objets.filter((o) => o.devant).flatMap(dessinerObjet),
    ];
  }, [images, n, etat.avatar, libre]);
  return <Svg width={taille} height={taille} viewBox={CADRE}><Formes formes={formes} id={id} /></Svg>;
}

/** L'avatar qui saute sur place : il s'écrase un peu à la réception (fin de séance, nouvelle tenue). */
export function AvatarSaute({ taille, humeur = 'content', hauteur = 18, avatar }: Props & { taille: number; hauteur?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  const reduit = useMouvementReduit();
  useEffect(() => {
    if (reduit) return;
    const vers = (toValue: number, duration: number, easing: (n: number) => number) => Animated.timing(v, { toValue, duration, easing, useNativeDriver: natif });
    const boucle = Animated.loop(Animated.sequence([vers(-1, 160, Easing.out(Easing.quad)), vers(1, 300, Easing.out(Easing.quad)), vers(0, 260, Easing.in(Easing.quad)), vers(-0.7, 90, Easing.out(Easing.quad)), vers(0, 140, Easing.inOut(Easing.quad)), Animated.delay(260)]));
    boucle.start();
    return () => boucle.stop();
  }, [v, reduit]);
  // -1 : écrasé au sol. 0 : posé. 1 : en haut du saut.
  const echelle = (bas: number, haut: number) => v.interpolate({ inputRange: [-1, 0, 1], outputRange: [bas, 1, haut] });
  return (
    <Animated.View style={{ transformOrigin: `50% ${PIEDS * 100}%`, transform: [{ translateY: v.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 0, -hauteur] }) }, { scaleX: echelle(1.05, 0.98) }, { scaleY: echelle(0.92, 1.03) }] }}>
      <Avatar taille={taille} humeur={humeur} avatar={avatar} />
    </Animated.View>
  );
}

/** L'avatar et une phrase dans une bulle. */
export function AvatarDit({ texte, humeur, fond = C.craie }: { texte: string; humeur?: Humeur; fond?: string }) {
  return (
    <View style={s.rang}>
      <Avatar taille={112} humeur={humeur} />
      <View style={[s.bulle, { backgroundColor: fond }]}><Text style={s.bulleTexte}>{texte}</Text></View>
    </View>
  );
}

const s = StyleSheet.create({
  rang: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -16 },
  bulle: { flex: 1, borderRadius: 18, borderBottomLeftRadius: 4, paddingHorizontal: 16, paddingVertical: 14 },
  bulleTexte: { color: C.nuit, fontSize: 16, fontFamily: P.demi, lineHeight: 21 },
});
