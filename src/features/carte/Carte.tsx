import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Ellipse, G, LinearGradient, Mask, Rect, Stop } from 'react-native-svg';

import { Titre } from '@/components/ui';
import type { Humeur } from '@/components/ui/avatar/Avatar';
import { SymboleEffort } from '@/components/ui/SymboleEffort';
import { C, CIEL, SCENE } from '@/constants/couleurs';
import fresque from '@/constants/fresque.json';
import { BANDES, DEPART, PARCOURS } from '@/constants/images';
import { P } from '@/constants/polices';
import {
  avancer, avantDecor, borneDuRavito, BORNES_PAR_DECOR, decorA, decrireDecor, pluriel, ravitosAtteints, recompenseDuRavito, SEANCES, seancesPourAtteindre, villesEtapes, type IdSeance,
} from '@/core';
import { useApp } from '@/state/store';

import { AvatarSurLaPiste, Flotte, Pulsation } from './Animations';
import { NomDuDecor, Vignette } from './Decouverte';
import { depart } from './depart';
import { BANDE_U, BANDES_PAR_TOUR, BORNES_PAR_BANDE, BORNES_PAR_PAS, coteLibre, LARGEUR_MAX, routeX, UNITES } from './geometrie';
import { lumiereA } from './lumiere';
import { Borne, Ravito, VilleEtape } from './Ravito';
import { Meteo, OmbreDeNuage, VivantSurLaCarte } from './Vivants';

const SOUS_LA_ROUTE = 14; // ce qu'on voit sous le départ, en bornes
const ECART_RAVITO = 20; // une ville-étape si près d'un ravito prend sa place
const TOUR = BANDES_PAR_TOUR * BORNES_PAR_BANDE;
const EMPREINTES = 50; // la longueur des traces de pas derrière l'avatar, en bornes
const FIXES = ['tourne', 'tourneLent', 'brille']; // accrochés au décor : ils restent même derrière une ville-étape
const DIX = Array.from({ length: 11 }, (_, i) => i / 10);

/** L'image d'une bande. La toute première n'a pas de décor avant elle. */
const imageDeLaBande = (k: number) => (k < 0 ? DEPART.avant : k === 0 ? DEPART.bande : BANDES[k % BANDES_PAR_TOUR]);
/** La couleur du sol à une borne, pour les côtés d'un grand écran. */
const solA = (b: number) => (b < 50 ? fresque.sols[2] : fresque.sols[Math.round(b / BORNES_PAR_PAS) % fresque.sols.length]);

/**
 * La route : sans fin, un ravito toutes les 100 bornes, un nouveau décor toutes les 200, et les objectifs en villes-étapes.
 * Les règles sont dans src/core/voyage.ts. `basCache` : la hauteur couverte en bas par la feuille de la séance.
 */
export function Carte({ basCache, humeur, onLancer }: { basCache: number; humeur: Humeur; onLancer: () => void }) {
  const { etat, modeDev, effortsParSemaine, restants, blocage } = useApp();
  const { height: hauteurEcran } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const [largeur, setLargeur] = useState(360);
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const { bornes } = etat;
  const villes = villesEtapes(etat.objectifs, bornes);

  // Géométrie, en bandes de 100 bornes : les 2 dernières, puis la suite jusqu'au bout du décor. Après, les nuages.
  // En dev : toute la route, du départ à la dernière ville.
  const premiereBande = modeDev ? 0 : Math.max(0, Math.floor(bornes / BORNES_PAR_BANDE) - 2);
  const finDecor = (decorA(bornes) + 1) * BORNES_PAR_DECOR;
  const fin = modeDev ? (Math.ceil(Math.max(finDecor, ...villes.map((v) => v.borne)) / BORNES_PAR_DECOR) + 1) * BORNES_PAR_DECOR : finDecor;
  const largeurMonde = Math.min(largeur, LARGEUR_MAX);
  const bordGauche = (largeur - largeurMonde) / 2;
  const u = largeurMonde / UNITES;
  const parBorne = (BANDE_U * u) / BORNES_PAR_BANDE;
  const debut = premiereBande * BORNES_PAR_BANDE;
  const hauteur = (fin - debut + SOUS_LA_ROUTE) * parBorne + 470;
  /** Où est une borne sur l'écran. */
  const x = useCallback((b: number) => largeur / 2 + routeX(b) * u, [largeur, u]);
  const y = useCallback((b: number) => hauteur - (b - debut + SOUS_LA_ROUTE) * parBorne, [hauteur, debut, parBorne]);
  /** Un point au bord de la route, du côté libre (ou de l'autre). `d` : la distance au milieu, en unités. */
  const bord = (b: number, d: number) => x(b) + coteLibre(b) * d * u;

  // On ne dessine que ce qui est proche de l'écran.
  const [zone, setZone] = useState(() => Math.round(y(bornes) / 300));
  const visible = (haut: number, bas: number) => bas > zone * 300 - 700 && haut < zone * 300 + hauteurEcran + 700;
  const proche = (b: number) => visible(y(b) - 7 * u, y(b) + u);
  const bandes = Array.from({ length: fin / BORNES_PAR_BANDE - premiereBande + 1 }, (_, i) => premiereBande - 1 + i)
    .map((k) => ({ k, haut: y((k + 1) * BORNES_PAR_BANDE), bas: y(k * BORNES_PAR_BANDE) })).filter((m) => visible(m.haut, m.bas));
  /** Le paysage au milieu de la partie visible : c'est lui qui décide de la météo. */
  const regard = debut - SOUS_LA_ROUTE + (hauteur - zone * 300 - (hauteurEcran - basCache) / 2) / parBorne;

  // L'avatar reste où il était tant que la séance est ouverte, puis court jusqu'à sa nouvelle place
  // une fois revenu sur la route (petit délai : le temps que l'écran de séance se ferme).
  const [borneVue, setBorneVue] = useState(depart.borneVue ?? bornes);
  useEffect(() => {
    if (etat.seanceEnCours) return;
    const id = setTimeout(() => { setBorneVue(bornes); depart.borneVue = bornes; }, 450);
    return () => clearTimeout(id);
  }, [bornes, etat.seanceEnCours]);

  // En entrant dans un nouveau décor, son nom apparaît une fois l'avatar arrivé.
  const [decouverte, setDecouverte] = useState<number | null>(null);
  const borneConnue = useRef(borneVue);
  useEffect(() => {
    const avant = borneConnue.current;
    borneConnue.current = borneVue;
    if (decorA(borneVue) <= decorA(avant)) return;
    const id = setTimeout(() => setDecouverte(decorA(borneVue)), 1500);
    return () => clearTimeout(id);
  }, [borneVue]);

  // L'avatar reste au milieu de la partie visible, au-dessus de la feuille et sous les pastilles du haut.
  const centree = useRef(false);
  const montrerAvatar = (anime: boolean) => defilement.current?.scrollTo({ y: Math.max(0, y(bornes) - Math.max((hauteurEcran - basCache) * 0.7, top + 70 + 3.4 * u)), animated: anime });
  useEffect(() => {
    const id = setTimeout(() => montrerAvatar(centree.current), 80);
    return () => clearTimeout(id);
  }, [bornes, largeur, basCache]);

  // Ce qui est posé au bord de la route, du plus loin au plus proche.
  const premierRavito = ravitosAtteints(debut) + 1;
  const ravitos = Array.from({ length: ravitosAtteints(fin) - premierRavito + 1 }, (_, i) => ({ n: premierRavito + i, b: borneDuRavito(premierRavito + i) }))
    .filter(({ b }) => proche(b) && !villes.some((v) => Math.abs(v.borne - b) < ECART_RAVITO));
  const surLaRoute = [
    ...ravitos.map(({ n, b }) => ({ b, dessin: <Ravito key={`r${b}`} borne={b} atteint={bornes >= b} x={bord(b, 3.25)} y={y(b - 1)} u={0.68 * u} cadeau={!!recompenseDuRavito(n, bornes)} /> })),
    ...villes.filter((v) => v.borne >= debut && v.borne <= fin && proche(v.borne)).map((v) => ({
      b: v.borne, dessin: <VilleEtape key={`v${v.objectifs[0].id}`} nom={v.objectifs.map((o) => o.libelle).join(' + ')} atteinte={v.atteinte} x={x(v.borne + 5)} y={y(v.borne + 5)} u={u} />,
    })),
  ].sort((a, b) => b.b - a.b);
  // Au bord des nuages, une ville ou un ravito passe devant : on l'aperçoit avant de voir la suite.
  const auBord = surLaRoute.filter((o) => o.b > fin - 8);
  const petitesBornes = Array.from({ length: Math.round((fin - debut) / BORNES_PAR_PAS) }, (_, i) => fin - (i + 1) * BORNES_PAR_PAS)
    .filter((b) => borneDuRavito(ravitosAtteints(b)) !== b && proche(b) && !villes.some((v) => b > v.borne - 14 && b < v.borne + 48));
  const loin = villes.filter((v) => !v.atteinte && v.borne > fin).slice(0, 2);
  const tours = [Math.floor(debut / TOUR), Math.floor(fin / TOUR)];
  const vivants = [...new Set(tours)].flatMap((tour) => fresque.vivants.map((v) => ({ v, b: tour * TOUR + v.borne }))).filter(({ v, b }) => b > debut && b < fin - 6 && proche(b) && (FIXES.includes(v.geste) || !villes.some((w) => b > w.borne - 8 && b < w.borne + 45)));
  const unVivant = ({ v, b }: (typeof vivants)[number]) => <VivantSurLaCarte key={`${v.image}${b}`} vivant={v} x={largeur / 2 + v.x * u} y={y(b)} u={u} />;

  // La prochaine séance : une bulle au bord de la route. À la porte d'une ville, il gênerait la lecture de son nom.
  const prochaine = restants.length && !blocage && borneVue === bornes && !villes.some((v) => bornes >= v.borne && bornes < v.borne + 8) ? avancer(bornes, effortsParSemaine) : null;

  /** Une borne s'écarte un peu si l'avatar est juste devant elle. */
  const borneX = (b: number) => {
    const cote = coteLibre(b);
    const cachee = b > borneVue - 4 && b < borneVue + 27;
    return cote * Math.max(cote * bord(b, 1.85), cachee ? cote * (x(borneVue) + cote * 1.45 * u) : -Infinity);
  };
  /** Le milieu de la bulle : à côté de la route, sans passer derrière l'avatar ni sortir de l'écran. */
  const bulle = (b: number) => {
    const cote = -coteLibre(b);
    const voulu = cote * Math.max(cote * (x(b) + cote * 2 * u), cote * (x(bornes) + cote * 1.95 * u));
    return Math.max(bordGauche + 1.1 * u, Math.min(bordGauche + largeurMonde - 1.1 * u, voulu));
  };

  return (
    <View style={{ flex: 1, backgroundColor: solA(debut) }}>
      <ScrollView
        ref={defilement} showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never" onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
        scrollEventThrottle={64} onScroll={(e) => setZone(Math.round(e.nativeEvent.contentOffset.y / 300))}
        onContentSizeChange={() => { if (!centree.current) { montrerAvatar(false); centree.current = true; } }} contentContainerStyle={{ paddingBottom: Math.max(0, basCache - 28) }}>
        <View style={{ height: hauteur, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: y(fin), backgroundColor: CIEL }} />

          {/* La fresque : les bandes se suivent sans raccord. */}
          {bandes.map(({ k, haut, bas }) => (
            <View key={k} style={{ position: 'absolute', left: 0, right: 0, top: haut, height: bas - haut + 1 }}>
              {bordGauche > 0 ? <Cotes de={k * BORNES_PAR_BANDE} largeur={largeur} /> : null}
              <Image source={imageDeLaBande(k)} contentFit="fill" transition={150} accessible={false} style={{ position: 'absolute', left: bordGauche, top: 0, width: largeurMonde, height: '100%' }} />
              {bordGauche > 0 ? <Cotes de={k * BORNES_PAR_BANDE} largeur={largeur} fondu={bordGauche} /> : null}
            </View>
          ))}
          <Empreintes borne={borneVue} debut={debut} x={x} y={y} u={u} largeur={largeur} />
          {vivants.filter(({ v }) => v.geste !== 'brille').map(unVivant)}
          {bandes.filter(({ k }) => k >= 0 && k * BORNES_PAR_BANDE < fin).map(({ k, haut }) => <OmbreDeNuage key={`o${k}`} largeur={largeur} y={haut + 3.5 * u} taille={(k % 2 ? 6 : 8) * u} duree={k % 2 ? 27000 : 34000} delai={k % 2 ? 9000 : 0} />)}
          {bandes.map(({ k, haut, bas }) => <Lumiere key={k} de={k * BORNES_PAR_BANDE} haut={Math.round(haut)} hauteur={Math.round(bas) - Math.round(haut)} />)}
          {vivants.filter(({ v }) => v.geste === 'brille').map(unVivant)}

          {petitesBornes.map((b) => <Borne key={b} numero={b} passee={bornes >= b} x={borneX(b)} y={y(b)} u={u} />)}
          {prochaine !== null ? <Prochaine x={x(prochaine)} bulle={bulle(prochaine)} y={y(prochaine)} u={u} anneau={(prochaine - bornes) * parBorne > 3 * u} effort={restants[0]} bornes={Math.round(prochaine) - Math.round(bornes)} onPress={onLancer} /> : null}
          {surLaRoute.filter((o) => !auBord.includes(o)).map((o) => o.dessin)}

          {/* Les nuages cachent la suite. */}
          <View style={[s.nuages, { height: Math.max(0, y(fin) - 2.6 * u), paddingBottom: (auBord.length ? 4.6 : 1.6) * u + 4 }]}>
            <Vignette decor={decorA(fin)} taille={auBord.length ? 84 : 118} cachee />
            <Titre taille={28}>Un nouveau décor</Titre>
            <Text style={s.nuagesTexte}>À découvrir dans {pluriel(seancesPourAtteindre(modeDev ? fin - bornes : avantDecor(bornes), effortsParSemaine), 'séance')}</Text>
            {loin.map((v) => <Text key={v.borne} style={s.etiquetteObjectif}>{v.objectifs.map((o) => o.libelle).join(' + ')} · borne {v.borne}</Text>)}
          </View>
          <View pointerEvents="none" style={{ position: 'absolute', left: -0.02 * largeur, top: y(fin) - 1.2 * u - 0.3 * largeur }}>
            <Flotte amplitude={0.16 * u} duree={7000}><Image source={PARCOURS.nuages} contentFit="fill" style={{ width: largeur * 1.04, height: largeur * 0.4815 }} /></Flotte>
          </View>
          {auBord.map((o) => o.dessin)}

          {/* L'avatar passe devant tout le reste. Quand on avance, il court jusqu'à sa nouvelle place. */}
          <AvatarSurLaPiste borne={borneVue} x={x} y={(b) => y(b) - 0.1 * u} taille={3.5 * u} humeur={humeur} />
          {/* Toucher l'avatar lance aussi la séance. */}
          {restants.length && !blocage && borneVue === bornes ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Lancer la prochaine séance" onPress={onLancer} style={{ position: 'absolute', left: x(bornes) - 1.1 * u, top: y(bornes) - 3.4 * u, width: 2.2 * u, height: 3.5 * u }} />
          ) : null}
        </View>
      </ScrollView>
      <Meteo paysage={decrireDecor(decorA(regard)).paysage} nuit={decrireDecor(decorA(regard)).lumiere === 2} largeur={largeur} hauteur={hauteurEcran - basCache} />
      {decouverte !== null ? <NomDuDecor decor={decouverte} top={top + 100} fini={() => setDecouverte(null)} /> : null}
    </View>
  );
}

/** Le sol qui continue sur les côtés d'un grand écran. `fondu` : la largeur d'un côté, pour effacer le bord de la fresque. */
function Cotes({ de, largeur, fondu = 0 }: { de: number; largeur: number; fondu?: number }) {
  const id = `${fondu ? 'bord' : 'sol'}${de}`;
  const bande = 44; // la largeur du bord qui s'efface
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <LinearGradient id={id} x1="0" y1="1" x2="0" y2="0">{[0, 1, 2, 3, 4].map((i) => <Stop key={i} offset={i / 4} stopColor={solA(Math.max(0, de + i * BORNES_PAR_PAS))} />)}</LinearGradient>
        <LinearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#FFFFFF" /><Stop offset="1" stopColor="#000000" /></LinearGradient>
        <LinearGradient id={`${id}d`} x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#000000" /><Stop offset="1" stopColor="#FFFFFF" /></LinearGradient>
        <Mask id={`${id}m`}>
          <Rect x={fondu} width={bande} height="100%" fill={`url(#${id}g)`} />
          <Rect x={largeur - fondu - bande} width={bande} height="100%" fill={`url(#${id}d)`} />
        </Mask>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} mask={fondu ? `url(#${id}m)` : undefined} />
    </Svg>
  );
}

/** La lumière du moment, en dégradé : le jour tombe peu à peu le long de la route. */
function Lumiere({ de, haut, hauteur }: { de: number; haut: number; hauteur: number }) {
  const tons = DIX.map((k) => ({ k, ...lumiereA(de + k * BORNES_PAR_BANDE) }));
  if (tons.every((t) => t.force === 0)) return null;
  return (
    <Svg pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: haut }} width="100%" height={hauteur}>
      <Defs><LinearGradient id={`lumiere${de}`} x1="0" y1="1" x2="0" y2="0">{tons.map((t) => <Stop key={t.k} offset={t.k} stopColor={t.teinte} stopOpacity={t.force} />)}</LinearGradient></Defs>
      <Rect width="100%" height={hauteur} fill={`url(#lumiere${de})`} />
    </Svg>
  );
}

/** Les traces de pas derrière l'avatar : elles s'effacent avec la distance. */
function Empreintes({ borne, debut, x, y, u, largeur }: { borne: number; debut: number; x: (b: number) => number; y: (b: number) => number; u: number; largeur: number }) {
  const haut = y(borne);
  const pas = Array.from({ length: EMPREINTES / 2 }, (_, i) => ({ i, b: borne - 3 - i * 2 })).filter(({ b }) => b > Math.max(0, debut - SOUS_LA_ROUTE));
  if (!pas.length) return null;
  return (
    <Svg pointerEvents="none" style={{ position: 'absolute', left: 0, top: haut }} width={largeur} height={y(borne - EMPREINTES - 4) - haut}>
      {pas.map(({ i, b }) => {
        const angle = Math.atan2(x(b + 1) - x(b - 1), y(b - 1) - y(b + 1));
        const cote = (i % 2 ? 1 : -1) * 0.2 * u;
        const sombre = decrireDecor(decorA(b)).paysage === 1;
        return (
          <G key={b} opacity={(sombre ? 0.6 : 0.3) * (1 - i / (EMPREINTES / 2))} transform={`translate(${(x(b) + Math.cos(angle) * cote).toFixed(1)} ${(y(b) - haut + Math.sin(angle) * cote).toFixed(1)}) rotate(${((angle * 180) / Math.PI).toFixed(1)})`}>
            <Ellipse cx={0} cy={-0.07 * u} rx={0.085 * u} ry={0.12 * u} fill={sombre ? C.blanc : C.nuit} />
            <Ellipse cx={0} cy={0.12 * u} rx={0.065 * u} ry={0.06 * u} fill={sombre ? C.blanc : C.nuit} />
          </G>
        );
      })}
    </Svg>
  );
}

/** Là où mène la prochaine séance : une bulle au bord de la route, et un anneau dessus si l'avatar ne le cache pas. Toucher la bulle la lance. */
function Prochaine({ x, bulle, y, u, anneau, effort, bornes, onPress }: { x: number; bulle: number; y: number; u: number; anneau: boolean; effort: IdSeance; bornes: number; onPress: () => void }) {
  return (
    <>
      {anneau ? <View pointerEvents="none" style={{ position: 'absolute', left: x - 0.7 * u, top: y - 0.7 * u }}>
        <View style={{ position: 'absolute', width: 1.4 * u, height: 1.4 * u, borderRadius: u, borderWidth: 0.13 * u, borderColor: C.blanc, backgroundColor: 'rgba(255, 255, 255, 0.28)', transform: [{ scaleY: 0.72 }] }} />
        <Pulsation taille={1.4 * u} couleur={C.blanc} />
      </View> : null}
      <View pointerEvents="none" style={{ position: 'absolute', left: bulle + (x > bulle ? 0.72 : -1.08) * u, top: y - 0.18 * u, width: 0.36 * u, height: 0.36 * u, backgroundColor: C.blanc, transform: [{ rotate: '45deg' }] }} />
      <Pressable accessibilityRole="button" accessibilityLabel={`Prochaine séance : ${SEANCES[effort].nom}, plus ${pluriel(bornes, 'borne')}`} onPress={onPress} hitSlop={8}
        style={({ pressed }) => [s.bulle, { left: bulle - 0.95 * u, top: y - 0.5 * u, width: 1.9 * u, height: u, borderRadius: 0.5 * u }, pressed && { opacity: 0.7 }]}>
        <SymboleEffort type={SEANCES[effort].type} taille={0.36 * u} />
        <Text style={{ color: C.nuit, fontFamily: P.noir, fontSize: 0.72 * u, lineHeight: 0.8 * u }}>+{bornes}</Text>
      </Pressable>
    </>
  );
}

const s = StyleSheet.create({
  nuages: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: SCENE.nuages, alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  nuagesTexte: { color: C.discret, fontFamily: P.demi, fontSize: 15 },
  bulle: { position: 'absolute', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: C.blanc, shadowColor: C.nuit, shadowOpacity: 0.22, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  etiquetteObjectif: { backgroundColor: C.objectif, color: C.encre, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, fontSize: 13.5, fontFamily: P.gras, overflow: 'hidden' },
});
