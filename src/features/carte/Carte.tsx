import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Titre } from '@/components/ui';
import type { Humeur } from '@/components/ui/avatar/Avatar';
import { SymboleEffort } from '@/components/ui/SymboleEffort';
import { C, CIEL, SCENE, SOLS } from '@/constants/couleurs';
import { CASES, MONDES, PARCOURS } from '@/constants/images';
import { P } from '@/constants/polices';
import { caseSommet, etapeDeLaCase, etatRavito, nomEtape, PAYSAGES, paysageDeLaSemaine, paysagesDecouverts, pluriel, prochainPaysage, recompenseDuRavito, SEANCES, semaineDeLaCase, type Etape } from '@/core';
import { useApp } from '@/state/store';

import { AvatarSurLaPiste, NuageVolant, Pulsation } from './Animations';
import { CASES_PAR_MODULE, IMAGE_MODULE, LARGEUR_MAX, moduleDe, PAS_U, pisteX, UNITES } from './geometrie';
import { depart } from './depart';
import { NouveauDecor, Vignette } from './Decouverte';
import { Arche, Panneau, Ravito } from './Ravito';

/**
 * Le parcours : une case par séance, un ravito au bout de chaque semaine, l'arche d'arrivée le jour de la course.
 * Les règles sont dans src/core/sentier.ts. `basCache` : la hauteur couverte en bas par la feuille de la séance.
 */
export function Carte({ basCache, humeur, onLancer }: { basCache: number; humeur: Humeur; onLancer: () => void }) {
  const app = useApp();
  const { etat, modeDev } = app;
  const n = app.casesParSemaine;
  const { height: hauteurEcran } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const [largeur, setLargeur] = useState(360);
  const [info, setInfo] = useState<string | null>(null);
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const profil = etat.profil!;
  const c = etat.caseActuelle;
  const sommet = caseSommet(etat.objectifs);

  // Géométrie : les 2 dernières semaines, celle-ci et la suivante, puis les nuages.
  // En dev : tout le parcours, de la case 1 au dernier objectif, sans nuages.
  const semaine = semaineDeLaCase(c, n);
  const premiereSemaine = modeDev ? 0 : Math.max(0, semaine - 2);
  const derniereSemaine = modeDev ? Math.max(semaine + 1, ...etat.objectifs.map((o) => semaineDeLaCase(o.caseCible, n))) : semaine + 1;
  const derniere = (derniereSemaine + 1) * n - 1; // la dernière case avant les nuages
  // On dessine des modules entiers (4 cases), même si la semaine s'arrête au milieu de l'un d'eux.
  const premierModule = moduleDe(premiereSemaine * n);
  const dernierModule = moduleDe(derniere);
  const premiere = premierModule * CASES_PAR_MODULE;
  const fin = modeDev ? (dernierModule + 1) * CASES_PAR_MODULE - 1 : derniere;
  const largeurMonde = Math.min(largeur, LARGEUR_MAX);
  const u = largeurMonde / UNITES;
  const pas = PAS_U * u;
  const tBas = premiere - 0.5 - 0.55;
  const hauteur = (fin + 0.5 - tBas) * pas + (modeDev ? 3.6 * u : 470);
  const x = useCallback((t: number) => largeur / 2 + pisteX(t) * u, [largeur, u]);
  const y = useCallback((t: number) => hauteur - (t - tBas) * pas, [hauteur, tBas, pas]);
  const monde = (sem: number) => paysageDeLaSemaine(sem, n, sommet);
  /** Le monde d'un module : celui de la semaine de sa case du milieu. */
  const mondeDuModule = (k: number) => monde(semaineDeLaCase(Math.max(0, k) * CASES_PAR_MODULE + 2, n));

  // On ne dessine que ce qui est proche de l'écran : le parcours peut faire 20 modules.
  const [zone, setZone] = useState(() => Math.round(y(c) / 300));
  const visible = (haut: number, bas: number) => bas > zone * 300 - 700 && haut < zone * 300 + hauteurEcran + 700;
  const modules = Array.from({ length: dernierModule - premierModule + 1 }, (_, i) => dernierModule - i) // du plus loin au plus proche
    .map((k) => ({ k, sol: y(k * CASES_PAR_MODULE - 0.5), haut: y((k + 1) * CASES_PAR_MODULE - 0.5) }))
    .filter((m) => visible(m.haut - 4 * u, m.sol + 2 * u));
  const cases = Array.from({ length: fin - premiere + 1 }, (_, i) => fin - i).filter((g) => visible(y(g) - 60, y(g) + 60));
  const semaines = Array.from({ length: derniereSemaine - premiereSemaine + 1 }, (_, i) => derniereSemaine - i);

  // Le message s'efface quand on avance d'une case.
  useEffect(() => setInfo(null), [c]);

  // L'avatar reste sur son ancienne case tant que la séance est ouverte, puis court jusqu'à la nouvelle
  // une fois revenu sur le parcours (petit délai : le temps que l'écran de séance se ferme).
  const [caseVue, setCaseVue] = useState(depart.caseVue ?? c);
  useEffect(() => {
    if (etat.seanceEnCours) return;
    const id = setTimeout(() => { setCaseVue(c); depart.caseVue = c; }, 450);
    return () => clearTimeout(id);
  }, [c, etat.seanceEnCours]);

  // En entrant dans un décor jamais vu, on le présente une fois l'avatar arrivé.
  const [decouverte, setDecouverte] = useState<number | null>(null);
  const caseConnue = useRef(caseVue);
  useEffect(() => {
    const avant = caseConnue.current;
    caseConnue.current = caseVue;
    if (caseVue <= avant) return;
    const vus = paysagesDecouverts(avant, n, sommet);
    const nouveau = paysagesDecouverts(caseVue, n, sommet).find((p) => !vus.includes(p));
    if (nouveau === undefined) return;
    const id = setTimeout(() => setDecouverte(nouveau), 2300);
    return () => clearTimeout(id);
  }, [caseVue]);

  // La case actuelle reste au milieu de la partie visible, au-dessus de la feuille.
  const centree = useRef(false);
  const montrerCase = (anime: boolean) => defilement.current?.scrollTo({ y: Math.max(0, y(c) - (hauteurEcran - basCache) * 0.66), animated: anime });
  useEffect(() => {
    const id = setTimeout(() => montrerCase(centree.current), 80);
    return () => clearTimeout(id);
  }, [c, largeur, basCache]);

  // Le décor suivant reste caché dans les nuages jusqu'à ce qu'on y entre.
  const surprise = prochainPaysage(c, n, sommet);

  const objectifDe = (g: number) => etat.objectifs.find((o) => o.caseCible === g);
  const caches = etat.objectifs.filter((o) => o.caseCible > derniere).sort((a, b) => a.caseCible - b.caseCible).slice(0, 2);

  const toucher = (g: number) => {
    if (g === c) return onLancer();
    const o = objectifDe(g);
    const nom = `Case ${g + 1} : ${o ? `objectif ${o.libelle} · ` : ''}${nomEtape(etapeDeLaCase(profil, g))}`;
    setInfo(g > c ? `${nom}. À venir.` : etat.casesSautees.includes(g) ? `${nom}. Sautée, sans points.` : `${nom}. Faite !`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: SOLS[mondeDuModule(premierModule)] }}>
      <ScrollView
        ref={defilement} showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never" onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
        scrollEventThrottle={64} onScroll={(e) => setZone(Math.round(e.nativeEvent.contentOffset.y / 300))}
        onContentSizeChange={() => { if (!centree.current) { montrerCase(false); centree.current = true; } }} contentContainerStyle={{ paddingBottom: Math.max(0, basCache - 28) }}>
        <View style={{ height: hauteur, overflow: 'hidden' }}>
          {/* Sous les images : le ciel au bout du parcours, et le sol qui déborde sur les côtés d'un grand écran. */}
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: y(fin + 0.5), backgroundColor: CIEL }} />
          {modules.map(({ k, sol, haut }) => <View key={k} style={{ position: 'absolute', left: 0, right: 0, top: haut, height: sol - haut + (k === premierModule ? pas : 1), backgroundColor: SOLS[mondeDuModule(k)] }} />)}

          {/* Les modules, du plus loin au plus proche : le bord d'un module et ses objets hauts passent devant celui de derrière. */}
          {modules.map(({ k, haut }) => (
            <Image
              key={k} source={MONDES[mondeDuModule(k)][Math.abs(k) % 2]} contentFit="fill" transition={150} accessible={false}
              style={{ position: 'absolute', left: (largeur - largeurMonde) / 2, top: haut - IMAGE_MODULE.auDessus * u, width: largeurMonde, height: IMAGE_MODULE.hauteur * u }}
            />
          ))}

          {/* À l'entrée d'un nouveau décor, un panneau avec son nom. */}
          {modules.filter(({ k }) => k * CASES_PAR_MODULE <= fin && (k <= 0 ? k === 0 : mondeDuModule(k) !== mondeDuModule(k - 1))).map(({ k, sol }) => (
            <Panneau key={k} nom={PAYSAGES[mondeDuModule(k)]} x={(largeur - largeurMonde) / 2 + 1.55 * u} y={sol - 0.75 * u} u={u} />
          ))}

          {/* Pas de ravito juste avant l'arrivée : l'arche prend la place. */}
          {semaines.filter((sem) => sommet !== (sem + 1) * n && visible(y((sem + 1) * n) - 100, y((sem + 1) * n) + 100)).map((sem) => (
            <Ravito key={sem} semaine={sem} etat={etatRavito(sem, n, c, etat.casesSautees)} x={x((sem + 1) * n - 0.58)} y={y((sem + 1) * n - 0.58)} u={0.9 * u} cadeau={!!recompenseDuRavito(sem, n, c, etat.casesSautees)} />
          ))}

          {cases.map((g) => {
            const o = objectifDe(g);
            const etape = etapeDeLaCase(profil, g);
            const etatCase = g < c ? (etat.casesSautees.includes(g) ? 'sautee' : 'faite') : g === c ? 'encours' : 'avenir';
            const aGauche = x(g) > largeur / 2;
            return (
              <View key={g} pointerEvents="box-none" style={{ position: 'absolute', left: 0, top: 0, width: largeur }}>
                {/* L'arche d'arrivée, derrière la case de la course et devant les suivantes. */}
                {g === sommet ? <Arche x={x(g)} y={y(g) - 0.3 * u} u={u} /> : null}
                <Case
                  x={x(g)} y={y(g)} u={u} etat={etatCase} objectif={!!o} etape={etape} faits={etatCase === 'encours' ? etat.effortsCase.length : 0}
                  libelle={`Case ${g + 1}${o ? `, objectif ${o.libelle}` : ''}, ${nomEtape(etape)}${g === c ? ', à faire' : ''}`}
                  texte={g === caseVue ? '' : o ? '★' : etatCase === 'faite' ? '✓' : etatCase === 'sautee' ? '↷' : String(g + 1)}
                  onPress={() => toucher(g)}
                />
                {o && g !== c && g !== sommet ? (
                  <Text numberOfLines={1} style={[s.etiquetteObjectif, { position: 'absolute', top: y(g) + 1.05 * u, width: 150, textAlign: 'center' }, { left: Math.max(8, Math.min(largeur - 158, x(g) - 75 + (aGauche ? -10 : 10))) }]}>{o.libelle}</Text>
                ) : null}
              </View>
            );
          })}

          {/* L'avatar est debout sur la case actuelle. Quand on avance, il court jusqu'à la suivante. */}
          <AvatarSurLaPiste numero={caseVue} x={x} y={(t) => y(t) - 0.2 * u} taille={3.8 * u} humeur={humeur} />

          {/* Les nuages cachent la suite (pas en dev : tout le parcours est visible). */}
          {modeDev ? null : (
            <>
              <View style={[s.nuages, { height: Math.max(0, y(derniere + 0.5) - 2.6 * u), paddingBottom: 1.6 * u + 4 }]}>
                {surprise ? <Vignette paysage={surprise.paysage} taille={118} cachee /> : null}
                <Titre taille={28}>{surprise ? 'Un nouveau décor' : 'La suite du voyage'}</Titre>
                <Text style={s.nuagesTexte}>{surprise ? `À découvrir dans ${pluriel(surprise.dans, 'case')}` : 'Atteins le prochain ravito pour voir plus loin'}</Text>
                {caches.map((o) => <Text key={o.id} style={s.etiquetteObjectif}>{o.libelle} · dans {pluriel(o.caseCible - c, 'case')}</Text>)}
              </View>
              <View pointerEvents="none" style={{ position: 'absolute', left: -0.02 * largeur, top: y(derniere + 0.5) - 1.2 * u - 0.3 * largeur }}>
                <Image source={PARCOURS.nuages} contentFit="fill" style={{ width: largeur * 1.04, height: largeur * 0.4815 }} />
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {decouverte !== null ? <NouveauDecor paysage={decouverte} fermer={() => setDecouverte(null)} /> : null}

      {/* Le message d'une case touchée. */}
      {info ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${info} Fermer le message`} onPress={() => setInfo(null)} style={[s.info, { top: top + 74 }]}>
          <Text style={s.infoTexte}>{info}</Text>
          <Text style={s.infoFermer}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Une case : un gros bouton couché sur la route, avec son numéro. Il s'enfonce quand on appuie. */
function Case({ x, y, u, etat, objectif, libelle, texte, etape, faits, onPress }: {
  x: number; y: number; u: number; etat: 'faite' | 'sautee' | 'encours' | 'avenir'; objectif: boolean; libelle: string; texte: string;
  etape: Etape; faits: number; onPress: () => void;
}) {
  // L'image fait 2,6 × 2,2 unités ; le dessus du disque est un peu plus haut que son centre.
  const [l, h] = [2.6 * u, 2.206 * u];
  const dessus = 0.27 * u;
  const clair = objectif || etat === 'avenir';
  return (
    <View style={{ position: 'absolute', left: x - l / 2, top: y - h / 2 - 0.135 * u, width: l, height: h }}>
      {etat === 'encours' ? <View pointerEvents="none" style={{ position: 'absolute', left: 0.1 * u, top: h / 2 - 1.2 * u }}><Pulsation taille={2.4 * u} couleur={C.blanc} /></View> : null}
      <Pressable accessibilityRole="button" accessibilityLabel={libelle} onPress={onPress} style={{ width: l, height: h }}>
        {({ pressed }) => (
          <View style={{ width: l, height: h, transform: [{ translateY: pressed ? 4 : 0 }] }}>
            <Image source={CASES[objectif ? 'objectif' : etat]} style={StyleSheet.absoluteFill} contentFit="contain" />
            <Text style={[s.caseTexte, { top: h / 2 - dessus / 2 - 0.5 * u, fontSize: 1.05 * u, lineHeight: 1.05 * u, color: clair ? C.nuit : C.blanc }]}>{texte}</Text>
            {/* Ce qui attend sur la case : un rond bleu pour la course, un carré sombre pour le renfo. */}
            {etat === 'avenir' || (etat === 'encours' && texte) ? (
              <View style={[s.pastilles, { left: l / 2 + 0.55 * u, top: h / 2 - 1.05 * u }]}>
                {etape.efforts.map((id, i) => <SymboleEffort key={i} type={SEANCES[id].type} fait={i < faits} />)}
              </View>
            ) : null}
          </View>
        )}
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  info: {
    position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: C.papier, borderRadius: 18, padding: 14,
    shadowColor: C.nuit, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  infoTexte: { flex: 1, color: C.nuit, fontSize: 15, fontFamily: P.demi, lineHeight: 21 },
  infoFermer: { color: C.discret, fontSize: 16, fontFamily: P.gras },
  nuages: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: SCENE.nuages, alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  nuagesTexte: { color: C.discret, fontFamily: P.demi, fontSize: 15 },
  pastilles: { position: 'absolute', flexDirection: 'row', gap: 4, backgroundColor: C.blanc, borderRadius: 11, paddingHorizontal: 5, paddingVertical: 4 },
  caseTexte: { position: 'absolute', left: 0, right: 0, fontFamily: P.noir, textAlign: 'center', transform: [{ scaleY: 0.77 }] },
  etiquetteObjectif: { backgroundColor: C.objectif, color: C.encre, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, fontSize: 13.5, fontFamily: P.gras, overflow: 'hidden' },
});
