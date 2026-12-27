import { Image } from 'expo-image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { Avatar, AvatarEnMouvement, AvatarGeste, AvatarSaute, PIEDS } from '@/components/ui/avatar/Avatar';
import { GESTES } from '@/components/ui/avatar/gestes';
import { HAUTEUR_BARRE } from '@/components/ui/avatar/poses';
import { C, SCENE } from '@/constants/couleurs';
import { BARRE, DISQUES, FONDS } from '@/constants/images';
import type { Geste } from '@/core';
import { NuageVolant, useBoucle, useImages } from '@/features/carte/Animations';
import { DessinRavito, DessinVille } from '@/features/carte/Ravito';

// Les décors de la séance. Les mesures sont en unités du studio (studio/scenes.cjs) ; `u` = une unité, en points.

const FEUILLE = 28; // la feuille du bas recouvre le décor de 28 points
const natif = Platform.OS !== 'web';

/** Mesure la place disponible, puis dessine. */
function Cadre({ fond, children }: { fond: string; children: (l: number, h: number) => ReactNode }) {
  const [{ l, h }, setTaille] = useState({ l: 0, h: 0 });
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: fond, overflow: 'hidden' }]} onLayout={(e) => setTaille({ l: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {l ? children(l, h) : null}
    </View>
  );
}

/** Un fond de 9,2 × 10,99 unités, calé en bas. Renvoie son unité. */
const uniteFond = (l: number, h: number) => Math.max(l / 9.2, h / 10.99);
function Fond({ source, l, h }: { source: number; l: number; h: number }) {
  const u = uniteFond(l, h);
  return <Image source={source} contentFit="fill" transition={120} accessible={false} style={{ position: 'absolute', bottom: 0, left: (l - 9.2 * u) / 2, width: 9.2 * u, height: 10.99 * u }} />;
}

// --- La force ---------------------------------------------------------------------------------------------------
/** Une répétition de squat : on descend doucement, on tient, on remonte vite, on souffle. */
const REPETITION = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 5, 4, 3, 2, 1];
const RAYON = 0.8665; // un gros disque : la hauteur de la barre posée au sol

/** L'exercice : chaque série faite ajoute un disque sur la barre. L'avatar enchaîne les squats pendant la série, il souffle pendant le repos. */
export function DecorForce({ series, serie, repos }: { series: number; serie: number; repos: boolean }) {
  const pas = useImages(REPETITION.length, 12, !repos);
  const image = repos ? 0 : REPETITION[pas];
  const zBarre = repos ? RAYON : HAUTEUR_BARRE[image] / 100;
  return (
    <Cadre fond={SCENE.force}>
      {(l, h) => {
        const uf = uniteFond(l, h);
        const u = Math.min(uf, (h - 74) / 4.4, l / 6.3); // l'avatar rétrécit si la place manque
        const sol = Math.max(FEUILLE + 16, 1.18 * uf); // le plateau, depuis le bas
        const yBarre = h - sol - zBarre * u;
        const place = { position: 'absolute', left: l / 2 - 2.1 * u, top: h - sol - 4.2 * u * PIEDS } as const;
        const barre = <Image source={BARRE} contentFit="contain" style={{ position: 'absolute', left: l / 2 - 3.3 * u, top: yBarre - 0.2475 * u, width: 6.6 * u, height: 0.495 * u }} />;
        return (
          <View accessible accessibilityRole="image" accessibilityLabel={`${serie} séries faites sur ${series}`} style={StyleSheet.absoluteFill}>
            <Fond source={FONDS.force} l={l} h={h} />
            {repos
              ? <><View style={place}><Avatar taille={4.2 * u} /></View>{barre}</>
              : <>{barre}<View style={place}><AvatarEnMouvement geste="squat" image={image} taille={4.2 * u} /></View></>}
            {Array.from({ length: Math.min(serie, DISQUES.length) }, (_, i) => <Paire key={i} i={i} x={l / 2} y={yBarre} u={u} neuve={i === serie - 1} />)}
          </View>
        );
      }}
    </Cadre>
  );
}

/** Tous les autres exercices : l'avatar montre le mouvement. `repos` : il souffle. `libre` : sans charge. */
export function DecorGeste({ geste, repos, libre }: { geste: Exclude<Geste, 'squat'>; repos?: boolean; libre?: boolean }) {
  const { suite, parSeconde } = GESTES[geste];
  const image = useImages(suite.length, parSeconde, !repos);
  return (
    <Cadre fond={SCENE.force}>
      {(l, h) => {
        const uf = uniteFond(l, h);
        const u = Math.min(uf, (h - 74) / 4.4, l / 4.6);
        const sol = Math.max(FEUILLE + 16, 1.18 * uf);
        return (
          <>
            <Fond source={FONDS.force} l={l} h={h} />
            <View style={{ position: 'absolute', left: l / 2 - 2.1 * u, top: h - sol - 4.2 * u * PIEDS }}>
              {repos ? <Avatar taille={4.2 * u} /> : <AvatarGeste geste={geste} image={image} taille={4.2 * u} libre={libre} />}
            </View>
          </>
        );
      }}
    </Cadre>
  );
}

/** Une paire de disques sur la barre. La dernière arrive en glissant depuis l'extérieur. */
function Paire({ i, x, y, u, neuve }: { i: number; x: number; y: number; u: number; neuve: boolean }) {
  const v = useRef(new Animated.Value(neuve ? 0 : 1)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(1.6)), useNativeDriver: natif }).start(); }, [v]);
  const [l, h] = [0.4 * u, 1.733 * u];
  const ecart = (1.89 + 0.1175 + i * 0.25) * u;
  return (
    <>
      {[-1, 1].map((c) => (
        <Animated.View key={c} style={{ position: 'absolute', left: x + c * ecart - l / 2, top: y - h / 2, opacity: v, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [c * 1.6 * u, 0] }) }] }}>
          <Image source={DISQUES[i % DISQUES.length]} contentFit="contain" style={{ width: l, height: h }} />
        </Animated.View>
      ))}
    </>
  );
}

// --- La course --------------------------------------------------------------------------------------------------
const BANDE = 20; // le décor fait 20 unités de large et se répète
const PISTE = 2.545; // la piste, depuis le bas de l'image

/** Où l'avatar vient d'arriver : une ville-étape, ou un ravito si `ville` est absent. */
export type Arrivee = { ville?: string };

/** L'avatar court, le décor défile. `arrivee` : il s'arrête au ravito, ou à la porte de la ville dont on donne le nom. */
export function DecorCourse({ arrivee }: { arrivee?: Arrivee }) {
  return <Cadre fond={SCENE.course}>{(l, h) => <Course l={l} h={h} arrivee={arrivee} />}</Cadre>;
}

function Course({ l, h, arrivee }: { l: number; h: number; arrivee?: Arrivee }) {
  const v = useBoucle(5200, { aller: true });
  const image = useImages(8, 13, !arrivee);
  const u = Math.max(30, Math.min(l / 7.4, h / 6.2));
  const sol = Math.max(FEUILLE + 34, h * 0.2);
  const copies = Math.ceil(l / (BANDE * u)) + 1;
  const largeur = BANDE * u;
  return (
    <>
      <NuageVolant largeur={l} y={h * 0.2} duree={16000} delai={0} taille={110} />
      <NuageVolant largeur={l} y={h * 0.34} duree={23000} delai={3500} taille={74} />
      <Animated.View style={{ position: 'absolute', left: 0, bottom: sol - PISTE * u, flexDirection: 'row', transform: [{ translateX: arrivee ? -6.2 * u : v.interpolate({ inputRange: [0, 1], outputRange: [0, -largeur] }) }] }}>
        {Array.from({ length: copies }, (_, i) => <Image key={i} source={FONDS.course} accessible={false} contentFit="fill" style={{ width: largeur, height: 8 * u }} />)}
      </Animated.View>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: Math.max(0, sol - PISTE * u + 1), backgroundColor: SCENE.pelouse }} />
      {arrivee?.ville ? <View style={{ position: 'absolute', left: l / 2 - 5.4 * u * 0.82, bottom: sol - 0.6 * u }}><DessinVille nom={arrivee.ville} atteinte u={u * 0.82} /></View>
        : arrivee ? <View style={{ position: 'absolute', left: l / 2 - 2.6 * u * 1.5, bottom: sol - 0.9 * u }}><DessinRavito atteint u={u * 1.5} /></View> : null}
      <View style={{ position: 'absolute', left: l / 2 - 2.1 * u, bottom: sol - 4.2 * u * (1 - PIEDS) - 0.3 * u }}>
        {arrivee ? <AvatarSaute taille={4.2 * u} hauteur={0.3 * u} /> : <AvatarEnMouvement geste="course" image={image} taille={4.2 * u} />}
      </View>
    </>
  );
}

// --- La fin -----------------------------------------------------------------------------------------------------
/** L'avatar sur la première marche du podium, devant les gradins. */
export function DecorPodium() {
  return (
    <Cadre fond={SCENE.podium}>
      {(l, h) => {
        const u = uniteFond(l, h);
        const taille = Math.min(3.3 * u, h * 0.62);
        return (
          <>
            <Fond source={FONDS.podium} l={l} h={h} />
            <View style={{ position: 'absolute', left: (l - taille) / 2, bottom: 2.5 * u - taille * (1 - PIEDS) }}><AvatarSaute taille={taille} hauteur={0.45 * u} /></View>
          </>
        );
      }}
    </Cadre>
  );
}

/** Un fond uni pour les textes posés sur un décor. */
export const VOILE = { backgroundColor: C.blanc, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 7, overflow: 'hidden' } as const;
