import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Titre } from '@/components/ui';
import type { Humeur } from '@/components/ui/avatar/Avatar';
import { SymboleEffort } from '@/components/ui/SymboleEffort';
import { C, CIEL, LUMIERES, SCENE, SOLS } from '@/constants/couleurs';
import { MONDES, PARCOURS } from '@/constants/images';
import { P } from '@/constants/polices';
import {
  avancer, avantDecor, BORNES_PAR_DECOR, decorA, decrireDecor, pluriel, ravitosAtteints, recompenseDuRavito, SEANCES, seancesPourAtteindre, villesEtapes, type IdSeance,
} from '@/core';
import { useApp } from '@/state/store';

import { AvatarSurLaPiste, Pulsation } from './Animations';
import { NouveauDecor, Vignette } from './Decouverte';
import { depart } from './depart';
import { BORNES_PAR_MODULE, IMAGE_MODULE, LARGEUR_MAX, PAS_PAR_MODULE, PAS_U, pisteX, UNITES } from './geometrie';
import { Borne, Panneau, Ravito, VilleEtape } from './Ravito';

const PAS_BORNE = 25; // une borne dessinée toutes les 25
const SOUS_LA_ROUTE = 0.55; // ce qu'on voit sous le départ, en pas
const ECART_RAVITO = 20; // une ville-étape si près d'un ravito prend sa place

/**
 * La route : sans fin, un ravito toutes les 100 bornes, un nouveau décor toutes les 200, et les objectifs en villes-étapes.
 * Les règles sont dans src/core/voyage.ts. `basCache` : la hauteur couverte en bas par la feuille de la séance.
 */
export function Carte({ basCache, humeur, onLancer }: { basCache: number; humeur: Humeur; onLancer: () => void }) {
  const { etat, modeDev, effortsParSemaine, restants, blocage } = useApp();
  const { height: hauteurEcran } = useWindowDimensions();
  const [largeur, setLargeur] = useState(360);
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const { bornes } = etat;
  const villes = villesEtapes(etat.objectifs, bornes);

  // Géométrie, en modules de 100 bornes : les 2 derniers, puis la suite jusqu'au bout du décor. Après, les nuages.
  // En dev : toute la route, du départ à la dernière ville, sans nuages.
  const ici = ravitosAtteints(bornes);
  const premierModule = modeDev ? 0 : Math.max(0, ici - 2);
  const finDecor = (decorA(bornes) + 1) * BORNES_PAR_DECOR;
  const fin = modeDev ? (Math.ceil(Math.max(finDecor, ...villes.map((v) => v.borne)) / BORNES_PAR_MODULE) + 1) * BORNES_PAR_MODULE : finDecor;
  const dernierModule = fin / BORNES_PAR_MODULE - 1;
  const largeurMonde = Math.min(largeur, LARGEUR_MAX);
  const bordGauche = (largeur - largeurMonde) / 2;
  const u = largeurMonde / UNITES;
  const pasParBorne = PAS_PAR_MODULE / BORNES_PAR_MODULE;
  const debut = premierModule * BORNES_PAR_MODULE;
  const hauteur = ((fin - debut) * pasParBorne + SOUS_LA_ROUTE) * PAS_U * u + (modeDev ? 3.6 * u : 470);
  /** Où est une borne sur l'écran. */
  const x = useCallback((b: number) => largeur / 2 + pisteX(b * pasParBorne) * u, [largeur, u, pasParBorne]);
  const y = useCallback((b: number) => hauteur - ((b - debut) * pasParBorne + SOUS_LA_ROUTE) * PAS_U * u, [hauteur, debut, pasParBorne, u]);
  const decorDuModule = (k: number) => decrireDecor(decorA(Math.max(0, k) * BORNES_PAR_MODULE));

  // On ne dessine que ce qui est proche de l'écran.
  const [zone, setZone] = useState(() => Math.round(y(bornes) / 300));
  const visible = (haut: number, bas: number) => bas > zone * 300 - 700 && haut < zone * 300 + hauteurEcran + 700;
  const proche = (b: number) => visible(y(b) - 7 * u, y(b) + u);
  const modules = Array.from({ length: dernierModule - premierModule + 1 }, (_, i) => dernierModule - i) // du plus loin au plus proche
    .map((k) => ({ k, decor: decorDuModule(k), sol: y(k * BORNES_PAR_MODULE), haut: y((k + 1) * BORNES_PAR_MODULE) }))
    .filter((m) => visible(m.haut - 4 * u, m.sol + 2 * u));

  // L'avatar reste où il était tant que la séance est ouverte, puis court jusqu'à sa nouvelle place
  // une fois revenu sur la route (petit délai : le temps que l'écran de séance se ferme).
  const [borneVue, setBorneVue] = useState(depart.borneVue ?? bornes);
  useEffect(() => {
    if (etat.seanceEnCours) return;
    const id = setTimeout(() => { setBorneVue(bornes); depart.borneVue = bornes; }, 450);
    return () => clearTimeout(id);
  }, [bornes, etat.seanceEnCours]);

  // En entrant dans un nouveau décor, on le présente une fois l'avatar arrivé.
  const [decouverte, setDecouverte] = useState<number | null>(null);
  const borneConnue = useRef(borneVue);
  useEffect(() => {
    const avant = borneConnue.current;
    borneConnue.current = borneVue;
    if (decorA(borneVue) <= decorA(avant)) return;
    const id = setTimeout(() => setDecouverte(decorA(borneVue)), 2300);
    return () => clearTimeout(id);
  }, [borneVue]);

  // L'avatar reste au milieu de la partie visible, au-dessus de la feuille.
  const centree = useRef(false);
  const montrerAvatar = (anime: boolean) => defilement.current?.scrollTo({ y: Math.max(0, y(bornes) - (hauteurEcran - basCache) * 0.66), animated: anime });
  useEffect(() => {
    const id = setTimeout(() => montrerAvatar(centree.current), 80);
    return () => clearTimeout(id);
  }, [bornes, largeur, basCache]);

  // Ce qui est posé sur la route, du plus loin au plus proche.
  const ravitos = Array.from({ length: dernierModule - premierModule + 1 }, (_, i) => (premierModule + i + 1) * BORNES_PAR_MODULE)
    .filter((b) => proche(b) && !villes.some((v) => Math.abs(v.borne - b) < ECART_RAVITO));
  const surLaRoute = [
    ...ravitos.map((b) => ({ b, dessin: <Ravito key={`r${b}`} borne={b} atteint={bornes >= b} x={x(b + 4)} y={y(b + 4)} u={0.9 * u} cadeau={!!recompenseDuRavito(b / BORNES_PAR_MODULE, bornes)} /> })),
    ...villes.filter((v) => v.borne >= debut && v.borne <= fin && proche(v.borne)).map((v) => ({
      b: v.borne, dessin: <VilleEtape key={`v${v.objectifs[0].id}`} nom={v.objectifs.map((o) => o.libelle).join(' + ')} atteinte={v.atteinte} x={x(v.borne + 5)} y={y(v.borne + 5)} u={u} />,
    })),
  ].sort((a, b) => b.b - a.b);
  // Au bord des nuages, une ville ou un ravito passe devant : on l'aperçoit avant de voir la suite.
  const auBord = surLaRoute.filter((o) => !modeDev && o.b > fin - 8);
  const petitesBornes = Array.from({ length: Math.round((fin - debut) / PAS_BORNE) }, (_, i) => fin - (i + 1) * PAS_BORNE)
    .filter((b) => b % BORNES_PAR_MODULE !== 0 && proche(b) && !villes.some((v) => b > v.borne - 14 && b < v.borne + 45));
  const loin = villes.filter((v) => !v.atteinte && v.borne > fin).slice(0, 2);

  // La trace du chemin déjà fait, comme sur une montre GPS.
  const trace = Array.from({ length: Math.max(1, Math.ceil((borneVue - debut) / 4)) + 1 }, (_, i) => Math.min(borneVue, debut + i * 4));
  const traceVisible = trace.filter((b) => visible(y(b) - 200, y(b) + 200));
  // Le fanion est du côté de la route où il n'y a pas de borne. À la porte d'une ville, il cacherait son nom.
  const prochaine = restants.length && !blocage && !villes.some((v) => bornes >= v.borne && bornes < v.borne + 8) ? avancer(bornes, effortsParSemaine) : null;

  return (
    <View style={{ flex: 1, backgroundColor: SOLS[decorDuModule(premierModule).paysage] }}>
      <ScrollView
        ref={defilement} showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never" onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
        scrollEventThrottle={64} onScroll={(e) => setZone(Math.round(e.nativeEvent.contentOffset.y / 300))}
        onContentSizeChange={() => { if (!centree.current) { montrerAvatar(false); centree.current = true; } }} contentContainerStyle={{ paddingBottom: Math.max(0, basCache - 28) }}>
        <View style={{ height: hauteur, overflow: 'hidden' }}>
          {/* Sous les images : le ciel au bout de la route, et le sol qui déborde sur les côtés d'un grand écran. */}
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: y(fin), backgroundColor: CIEL }} />
          {modules.map(({ k, decor, sol, haut }) => {
            const lumiere = LUMIERES[decor.lumiere];
            const cadre = { position: 'absolute', left: 0, right: 0, top: haut, height: sol - haut + (k === premierModule ? PAS_U * u : 1) } as const;
            return (
              <View key={k} style={[cadre, { backgroundColor: SOLS[decor.paysage] }]}>
                {lumiere ? <View style={[StyleSheet.absoluteFill, { backgroundColor: lumiere.teinte, opacity: lumiere.force }]} /> : null}
              </View>
            );
          })}

          {/* Les modules, du plus loin au plus proche : le bord d'un module et ses objets hauts passent devant celui de derrière. */}
          {modules.map(({ k, decor, haut }) => {
            const lumiere = LUMIERES[decor.lumiere];
            const image = { source: MONDES[decor.paysage][k % 2], contentFit: 'fill', accessible: false } as const;
            return (
              <View key={k} style={{ position: 'absolute', left: bordGauche, top: haut - IMAGE_MODULE.auDessus * u, width: largeurMonde, height: IMAGE_MODULE.hauteur * u }}>
                <Image {...image} transition={150} style={StyleSheet.absoluteFill} />
                {/* La même image, d'une seule teinte : elle colore le décor sans déborder de ses bords. */}
                {lumiere ? <Image {...image} tintColor={lumiere.teinte} style={[StyleSheet.absoluteFill, { opacity: lumiere.force }]} /> : null}
              </View>
            );
          })}

          {borneVue > debut && traceVisible.length > 1 ? (
            <Svg pointerEvents="none" style={{ position: 'absolute', left: 0, top: y(traceVisible[traceVisible.length - 1]) - 20 }} width={largeur} height={y(traceVisible[0]) - y(traceVisible[traceVisible.length - 1]) + 40}>
              {[{ c: C.blanc, l: 0.42 }, { c: C.accent, l: 0.24 }].map(({ c, l }) => (
                <Path key={c} fill="none" stroke={c} strokeWidth={l * u} strokeLinecap="round" strokeLinejoin="round"
                  d={traceVisible.map((b, i) => `${i ? 'L' : 'M'}${x(b).toFixed(1)} ${(y(b) - y(traceVisible[traceVisible.length - 1]) + 20).toFixed(1)}`).join('')} />
              ))}
            </Svg>
          ) : null}

          {/* À l'entrée d'un nouveau décor, un panneau avec son nom. */}
          {modules.filter(({ k }) => (k * BORNES_PAR_MODULE) % BORNES_PAR_DECOR === 0 && !villes.some((v) => Math.abs(v.borne - k * BORNES_PAR_MODULE) < ECART_RAVITO)).map(({ k, decor, sol }) => (
            <Panneau key={k} nom={decor.nom} x={bordGauche + 1.55 * u} y={sol - 1.6 * u} u={u} />
          ))}
          {petitesBornes.map((b) => <Borne key={b} numero={b} x={x(b) + (x(b) > largeur / 2 ? -1.75 : 1.75) * u} y={y(b)} u={u} />)}
          {surLaRoute.filter((o) => !auBord.includes(o)).map((o) => o.dessin)}
          {prochaine !== null && borneVue === bornes ? <Fanion x={x(prochaine)} cote={x(prochaine) > largeur / 2 ? 1 : -1} y={y(prochaine)} u={u} efforts={restants.slice(0, 1)} bornes={Math.round(prochaine) - Math.round(bornes)} onPress={onLancer} /> : null}

          {/* Les nuages cachent la suite (pas en dev : toute la route est visible). */}
          {modeDev ? null : (
            <>
              <View style={[s.nuages, { height: Math.max(0, y(fin) - 2.6 * u), paddingBottom: (auBord.length ? 4.6 : 1.6) * u + 4 }]}>
                <Vignette decor={decorA(fin)} taille={auBord.length ? 84 : 118} cachee />
                <Titre taille={28}>Un nouveau décor</Titre>
                <Text style={s.nuagesTexte}>À découvrir dans {pluriel(seancesPourAtteindre(avantDecor(bornes), effortsParSemaine), 'séance')}</Text>
                {loin.map((v) => <Text key={v.borne} style={s.etiquetteObjectif}>{v.objectifs.map((o) => o.libelle).join(' + ')} · borne {v.borne}</Text>)}
              </View>
              <View pointerEvents="none" style={{ position: 'absolute', left: -0.02 * largeur, top: y(fin) - 1.2 * u - 0.3 * largeur }}>
                <Image source={PARCOURS.nuages} contentFit="fill" style={{ width: largeur * 1.04, height: largeur * 0.4815 }} />
              </View>
              {auBord.map((o) => o.dessin)}
            </>
          )}

          {/* L'avatar passe devant tout le reste. Quand on avance, il court jusqu'à sa nouvelle place. */}
          <AvatarSurLaPiste borne={borneVue} x={x} y={(b) => y(b) - 0.1 * u} taille={3.8 * u} humeur={humeur} />
          {/* Toucher l'avatar lance aussi la séance : au pied d'une ville, il n'y a pas de fanion. */}
          {restants.length && !blocage && borneVue === bornes ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Lancer la prochaine séance" onPress={onLancer} style={{ position: 'absolute', left: x(bornes) - 1.1 * u, top: y(bornes) - 3.6 * u, width: 2.2 * u, height: 3.7 * u }} />
          ) : null}
        </View>
      </ScrollView>
      {decouverte !== null ? <NouveauDecor decor={decouverte} fermer={() => setDecouverte(null)} /> : null}
    </View>
  );
}

/** Un fanion là où mène la prochaine séance. Le toucher la lance. */
function Fanion({ x, cote, y, u, efforts, bornes, onPress }: { x: number; cote: 1 | -1; y: number; u: number; efforts: IdSeance[]; bornes: number; onPress: () => void }) {
  const [l, h] = [2.1 * u, 3.08 * u];
  return (
    <>
      <View pointerEvents="none" style={{ position: 'absolute', left: x - 0.9 * u, top: y - 0.9 * u }}><Pulsation taille={1.8 * u} couleur={C.blanc} /></View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Prochaine séance : ${efforts.map((id) => SEANCES[id].nom).join(', ')}, plus ${pluriel(bornes, 'borne')}`} onPress={onPress}
        style={({ pressed }) => ({ position: 'absolute', left: x + cote * 0.75 * u - 0.2 * l, top: y - 0.936 * h, width: l, height: h, opacity: pressed ? 0.7 : 1 })}>
        <Image source={PARCOURS.fanion} contentFit="contain" style={{ width: l, height: h }} />
        <View style={[s.fanion, { left: 0.27 * l, top: 0.1 * h, width: 0.6 * l, height: 0.33 * h }]}>
          {efforts.map((id) => <SymboleEffort key={id} type={SEANCES[id].type} taille={0.36 * u} />)}
          <Text style={{ color: C.nuit, fontFamily: P.noir, fontSize: 0.72 * u, lineHeight: 0.8 * u }}>+{bornes}</Text>
        </View>
      </Pressable>
    </>
  );
}

const s = StyleSheet.create({
  nuages: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: SCENE.nuages, alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  nuagesTexte: { color: C.discret, fontFamily: P.demi, fontSize: 15 },
  fanion: { position: 'absolute', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3 },
  etiquetteObjectif: { backgroundColor: C.objectif, color: C.encre, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, fontSize: 13.5, fontFamily: P.gras, overflow: 'hidden' },
});
