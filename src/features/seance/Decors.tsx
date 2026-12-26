import { Image } from 'expo-image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { ImageParImage, Kilo, KiloSaute, PIEDS } from '@/components/ui/Kilo';
import { C, SCENE } from '@/constants/couleurs';
import { BARRE, DISQUES, FONDS, FOULEE, LEVER } from '@/constants/images';
import type { EtatRavito } from '@/core';
import { NuageVolant, useBoucle, useImages } from '@/features/carte/Animations';
import { DessinRavito } from '@/features/carte/Ravito';

// Les décors 3D de la séance. Les mesures sont en unités du studio (studio/scenes.py) ; `u` = une unité, en points.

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
// Où est la barre à chaque image du développé : hauteur et profondeur, comme dans pose_leve() du studio.
const BARRES = [[1.72, -0.72], [1.928, -0.656], [2.424, -0.502], [3.016, -0.318], [3.512, -0.164], [3.72, -0.1]] as const;
/** Une répétition : on pousse vite, on tient, on redescend doucement, on souffle. */
const REPETITION = [0, 0, 0, 0, 1, 2, 3, 4, 5, 5, 5, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1];
const RAYON = 0.82;
const [COS, SIN] = [Math.cos((10 * Math.PI) / 180), Math.sin((10 * Math.PI) / 180)];

/** L'exercice : chaque série faite ajoute un disque sur la barre de Kilo. Il pousse pendant la série, il souffle pendant le repos. */
export function DecorForce({ series, serie, repos }: { series: number; serie: number; repos: boolean }) {
  const pas = useImages(REPETITION.length, 12, !repos);
  const image = repos ? 0 : REPETITION[pas];
  return (
    <Cadre fond={SCENE.force}>
      {(l, h) => {
        const uf = uniteFond(l, h);
        const u = Math.min(uf, (h - 74) / 5.3, l / 6.3); // Kilo rétrécit si la place manque
        const sol = Math.max(FEUILLE + 16, 1.18 * uf); // le plateau, depuis le bas
        const y = (z: number, prof: number) => h - sol - (z * COS + prof * SIN) * u; // une hauteur du studio, en points depuis le haut
        const [z, prof] = repos ? [RAYON, -1.1] : BARRES[image];
        const yBarre = y(z, prof);
        return (
          <View accessible accessibilityRole="image" accessibilityLabel={`${serie} séries faites sur ${series}`} style={StyleSheet.absoluteFill}>
            <Fond source={FONDS.force} l={l} h={h} />
            {repos ? (
              <>
                <View style={{ position: 'absolute', left: l / 2 - 2.1 * u, top: h - sol - 4.2 * u * PIEDS }}><Kilo taille={4.2 * u} humeur="calme" /></View>
                <Image source={BARRE} contentFit="contain" style={{ position: 'absolute', left: l / 2 - 3.3 * u, top: yBarre - 0.2475 * u, width: 6.6 * u, height: 0.495 * u }} />
              </>
            ) : (
              <View style={{ position: 'absolute', left: l / 2 - 3.3 * u, top: h - sol - (2.31 + 2.05 * COS) * u }}><ImageParImage images={LEVER} i={image} largeur={6.6 * u} hauteur={4.62 * u} /></View>
            )}
            {Array.from({ length: Math.min(serie, DISQUES.length) }, (_, i) => <Paire key={i} i={i} x={l / 2} y={yBarre} u={u} neuve={i === serie - 1} />)}
          </View>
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

/** Kilo court, le décor défile. `ravito` : il est arrivé, tout s'arrête devant le stand. */
export function DecorCourse({ ravito }: { ravito?: EtatRavito }) {
  return <Cadre fond={SCENE.course}>{(l, h) => <Course l={l} h={h} ravito={ravito} />}</Cadre>;
}

function Course({ l, h, ravito }: { l: number; h: number; ravito?: EtatRavito }) {
  const v = useBoucle(5200, { aller: true });
  const image = useImages(FOULEE.length, 13, !ravito);
  const u = Math.max(30, Math.min(l / 7.4, h / 6.2));
  const sol = Math.max(FEUILLE + 34, h * 0.2);
  const copies = Math.ceil(l / (BANDE * u)) + 1;
  const largeur = BANDE * u;
  return (
    <>
      <NuageVolant largeur={l} y={h * 0.2} duree={16000} delai={0} taille={110} />
      <NuageVolant largeur={l} y={h * 0.34} duree={23000} delai={3500} taille={74} />
      <Animated.View style={{ position: 'absolute', left: 0, bottom: sol - PISTE * u, flexDirection: 'row', transform: [{ translateX: ravito ? -6.2 * u : v.interpolate({ inputRange: [0, 1], outputRange: [0, -largeur] }) }] }}>
        {Array.from({ length: copies }, (_, i) => <Image key={i} source={FONDS.course} accessible={false} contentFit="fill" style={{ width: largeur, height: 8 * u }} />)}
      </Animated.View>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: Math.max(0, sol - PISTE * u + 1), backgroundColor: '#F2D7CF' }} />
      {ravito ? <View style={{ position: 'absolute', left: l / 2 - 2.6 * u * 1.5, bottom: sol - 0.9 * u }}><DessinRavito allume={ravito === 'allume'} u={u * 1.5} /></View> : null}
      <View style={{ position: 'absolute', left: l / 2 - 2.1 * u, bottom: sol - 4.2 * u * (1 - PIEDS) - 0.3 * u }}>
        {ravito ? <KiloSaute taille={4.2 * u * 0.92} hauteur={0.4 * u} /> : <ImageParImage images={FOULEE} i={image} largeur={4.4 * u} hauteur={4.4 * u} />}
      </View>
    </>
  );
}

// --- La fin -----------------------------------------------------------------------------------------------------
/** Kilo sur la première marche du podium, devant les gradins. */
export function DecorPodium() {
  return (
    <Cadre fond={SCENE.podium}>
      {(l, h) => {
        const u = uniteFond(l, h);
        const taille = Math.min(3.3 * u, h * 0.62);
        return (
          <>
            <Fond source={FONDS.podium} l={l} h={h} />
            <View style={{ position: 'absolute', left: (l - taille) / 2, bottom: 2.5 * u - taille * (1 - PIEDS) }}><KiloSaute taille={taille} hauteur={0.45 * u} /></View>
          </>
        );
      }}
    </Cadre>
  );
}

/** Un fond uni pour les textes posés sur un décor. */
export const VOILE = { backgroundColor: C.blanc, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 7, overflow: 'hidden' } as const;
