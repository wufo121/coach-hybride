import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Titre } from '@/components/ui';
import { Kilo, type Humeur } from '@/components/ui/Kilo';
import { SymboleEffort } from '@/components/ui/SymboleEffort';
import { C, CARTE } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { caseSommet, etapeDeLaCase, etatRefuge, nomEtape, PAYSAGES, paysageDeLaSemaine, pluriel, SEANCES, semaineDeLaCase, type Etape } from '@/core';
import { useApp } from '@/state/store';

import { BordNuages, Deplace, Flotte, Pulsation } from './Animations';
import { Chemin } from './Chemin';
import { Decor, SOLS } from './Decor';
import { cheminX, PAS } from './geometrie';
import { kilo } from './kilo';
import { Arche, Refuge } from './Refuge';

/**
 * Le sentier dessiné : une case par séance, un refuge au bout de chaque semaine, l'arche d'arrivée au sommet.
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
  // En dev : tout le sentier, de la case 1 au dernier objectif, sans nuages.
  const semaine = semaineDeLaCase(c, n);
  const premiereSemaine = modeDev ? 0 : Math.max(0, semaine - 2);
  const derniereSemaine = modeDev ? Math.max(semaine + 1, ...etat.objectifs.map((o) => semaineDeLaCase(o.caseCible, n))) : semaine + 1;
  const semaines = Array.from({ length: derniereSemaine - premiereSemaine + 1 }, (_, i) => premiereSemaine + i);
  const premiere = premiereSemaine * n;
  const derniere = (derniereSemaine + 1) * n - 1;
  const tBas = premiereSemaine ? premiere - 0.5 : -1.3;
  const tHaut = derniere + 0.5;
  // En haut, assez de nuages pour lire leur texte sous les jetons du feu et de l'objectif.
  const hauteur = (tHaut + (modeDev ? 1.7 : 2.6) - tBas) * PAS;
  const x = useCallback((t: number) => cheminX(t, largeur), [largeur]);
  const y = useCallback((t: number) => hauteur - (t - tBas) * PAS, [hauteur, tBas]);
  const biome = (s: number) => paysageDeLaSemaine(s, n, sommet);
  /** Du côté où il y a le plus de place par rapport au chemin. */
  const xRefuge = (s: number) => (x((s + 1) * n - 0.7) > largeur / 2 ? 54 : largeur - 54);

  // Le message s'efface quand on avance d'une case.
  useEffect(() => setInfo(null), [c]);

  // Kilo reste sur son ancienne case tant que la séance est ouverte, puis saute sur la nouvelle
  // une fois revenu sur le sentier (petit délai : le temps que l'écran de séance se ferme).
  const [caseKilo, setCaseKilo] = useState(kilo.caseVue ?? c);
  useEffect(() => {
    if (etat.seanceEnCours) return;
    const id = setTimeout(() => { setCaseKilo(c); kilo.caseVue = c; }, 450);
    return () => clearTimeout(id);
  }, [c, etat.seanceEnCours]);

  // La case actuelle reste au milieu de la partie visible, au-dessus de la feuille.
  const centree = useRef(false);
  const montrerCase = (anime: boolean) => defilement.current?.scrollTo({ y: Math.max(0, y(c) - (hauteurEcran - basCache) * 0.62), animated: anime });
  useEffect(() => {
    const id = setTimeout(() => montrerCase(centree.current), 80);
    return () => clearTimeout(id);
  }, [c, largeur, basCache]);

  const objectifDe = (g: number) => etat.objectifs.find((o) => o.caseCible === g);
  const caches = etat.objectifs.filter((o) => o.caseCible > derniere).sort((a, b) => a.caseCible - b.caseCible).slice(0, 2);

  const toucher = (g: number) => {
    if (g === c) return onLancer();
    const o = objectifDe(g);
    const nom = `Case ${g + 1} : ${o ? `objectif ${o.libelle} · ` : ''}${nomEtape(etapeDeLaCase(profil, g))}`;
    setInfo(g > c ? `${nom}. À venir.` : etat.casesSautees.includes(g) ? `${nom}. Sautée, sans points.` : `${nom}. Faite !`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: SOLS[biome(premiereSemaine)] }}>
      <ScrollView
        ref={defilement} showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never" onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
        onContentSizeChange={() => { if (!centree.current) { montrerCase(false); centree.current = true; } }} contentContainerStyle={{ paddingBottom: Math.max(0, basCache - 28) }}>
        <View style={{ height: hauteur, overflow: 'hidden' }}>
          {semaines.map((sem) => (
            <View key={sem} style={{ position: 'absolute', left: 0, right: 0, top: y((sem + 1) * n - 0.5), height: n * PAS }}>
              <Decor semaine={sem} cases={n} biome={biome(sem)} biomeSuivant={biome(sem + 1)} largeur={largeur} xRefuge={xRefuge(sem)} />
            </View>
          ))}

          <Chemin largeur={largeur} hauteur={hauteur} debut={premiereSemaine ? tBas : -0.9} fin={tHaut + 0.4} actuelle={c} x={x} y={y} />

          {/* L'arche d'arrivée derrière la case du sommet. */}
          {sommet !== null && sommet >= premiere && sommet <= derniere ? <Arche x={x(sommet)} y={y(sommet)} /> : null}

          {semaines.map((sem) => (
            <Refuge key={sem} semaine={sem} etat={etatRefuge(sem, n, c, etat.casesSautees)} x={xRefuge(sem)} y={y((sem + 1) * n - 0.75)} />
          ))}

          {/* Le nom du paysage, là où il change. */}
          {semaines.filter((sem) => sem === 0 || biome(sem) !== biome(sem - 1)).map((sem) => {
            const t = sem ? sem * n - 0.05 : -0.8;
            return <Text key={sem} style={[s.panneau, { top: y(t) - 14 }, x(t) > largeur / 2 ? { left: 12 } : { right: 12 }]}>{PAYSAGES[biome(sem)]}</Text>;
          })}

          {Array.from({ length: derniere - premiere + 1 }, (_, i) => premiere + i).map((g) => {
            const o = objectifDe(g);
            const etape = etapeDeLaCase(profil, g);
            const etatCase = g < c ? (etat.casesSautees.includes(g) ? 'sautee' : 'faite') : g === c ? 'encours' : 'avenir';
            const aGauche = x(g) > largeur / 2;
            return (
              <View key={g}>
                <Case3D
                  x={x(g)} y={y(g)} etat={etatCase} objectif={!!o} etape={etape} faits={etatCase === 'encours' ? etat.effortsCase.length : 0}
                  libelle={`Case ${g + 1}${o ? `, objectif ${o.libelle}` : ''}, ${nomEtape(etape)}${g === c ? ', à faire' : ''}`}
                  texte={o ? '★' : etatCase === 'faite' ? '✓' : etatCase === 'sautee' ? '↷' : String(g + 1)}
                  onPress={() => toucher(g)}
                />
                {o && g !== c ? (
                  <Text style={[s.etiquetteObjectif, { position: 'absolute', top: y(g) + 38, maxWidth: 170 }, aGauche ? { right: largeur - x(g) - 40 } : { left: x(g) - 40 }]}>{o.libelle}</Text>
                ) : null}
              </View>
            );
          })}

          {/* Kilo attend sur la case actuelle, et y saute quand on avance. */}
          <Deplace x={x(caseKilo) > largeur / 2 ? x(caseKilo) - 132 : x(caseKilo) + 42} y={y(caseKilo) - 46} cle={caseKilo}>
            <View style={s.ombreKilo} />
            <Flotte amplitude={4}><Kilo taille={90} humeur={humeur} /></Flotte>
          </Deplace>

          {/* Les nuages cachent la suite (pas en dev : tout le sentier est visible). */}
          {modeDev ? null : (
            <>
              <View style={[s.nuages, { height: y(tHaut) - 20 }]}>
                <Titre taille={24}>{PAYSAGES[biome(derniereSemaine + 1)]}</Titre>
                <Text style={s.nuagesTexte}>Atteins le prochain refuge pour voir plus loin</Text>
                {caches.map((o) => <Text key={o.id} style={s.etiquetteObjectif}>{o.libelle} · dans {pluriel(o.caseCible - c, 'case')}</Text>)}
              </View>
              <BordNuages largeur={largeur} y={y(tHaut) - 20} />
            </>
          )}
        </View>
      </ScrollView>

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

const TRANCHE = 8; // épaisseur de la case, en points

/** Une case : un disque de fonte posé sur le chemin (rainure, reflet, tranche). Elle s'enfonce quand on appuie. */
function Case3D({ x, y, etat, objectif, libelle, texte, etape, faits, onPress }: {
  x: number; y: number; etat: 'faite' | 'sautee' | 'encours' | 'avenir'; objectif: boolean; libelle: string; texte: string;
  etape: Etape; faits: number; onPress: () => void;
}) {
  const t = objectif ? 74 : etat === 'encours' ? 74 : 58;
  const dessus = objectif ? C.objectif : etat === 'faite' ? CARTE.caseFaite : etat === 'sautee' ? CARTE.caseSautee : etat === 'encours' ? C.accent : CARTE.caseAVenir;
  const tranche = objectif ? CARTE.caseObjectifTranche : etat === 'faite' ? CARTE.caseFaiteTranche : etat === 'sautee' ? CARTE.caseSauteeTranche : etat === 'encours' ? CARTE.caseEnCoursTranche : CARTE.caseAVenirTranche;
  const clair = objectif || etat === 'avenir';
  return (
    <View style={{ position: 'absolute', left: x - t / 2, top: y - t / 2, width: t, height: t + TRANCHE }}>
      <View style={[s.ombreCase, { width: t * 1.04, height: t * 0.34, left: -t * 0.02, top: t + TRANCHE - t * 0.2 }]} />
      {etat === 'encours' ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: -2, top: TRANCHE / 2 - 2 }}><Pulsation taille={t + 4} couleur={objectif ? C.objectif : C.accent} /></View>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel={libelle} onPress={onPress} hitSlop={6} style={{ width: t, height: t + TRANCHE }}>
        {({ pressed }) => (
          <>
            <View style={{ position: 'absolute', top: TRANCHE, width: t, height: t, borderRadius: t / 2, backgroundColor: tranche }} />
            <View style={[s.dessus, { top: pressed ? TRANCHE - 2 : 0, width: t, height: t, borderRadius: t / 2, backgroundColor: dessus, borderColor: etat === 'faite' ? '#3E6353' : C.blanc }]}>
              <View style={[s.rainure, { width: t - 17, height: t - 17, borderRadius: t / 2, borderColor: clair ? 'rgba(18,41,31,0.14)' : 'rgba(255,255,255,0.26)' }]} />
              <View style={[s.reflet, { width: t * 0.34, height: t * 0.12, top: t * 0.08, left: t * 0.16 }]} />
              <Text style={[s.caseTexte, { color: clair ? C.foret : C.blanc, fontSize: t * 0.34, lineHeight: t * 0.42 }]}>{texte}</Text>
            </View>
            {/* Ce qui attend sur la case : un rond bleu pour la course, un carré sombre pour le renfo. */}
            {etat === 'avenir' || etat === 'encours' ? (
              <View style={[s.pastilles, { top: (pressed ? TRANCHE - 2 : 0) - 9 }]}>
                {etape.efforts.map((id, i) => <SymboleEffort key={i} type={SEANCES[id].type} fait={i < faits} />)}
              </View>
            ) : null}
          </>
        )}
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  info: {
    position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: C.papier, borderRadius: 18, padding: 14,
    shadowColor: C.foret, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  infoTexte: { flex: 1, color: C.foret, fontSize: 15, fontFamily: P.demi, lineHeight: 21 },
  infoFermer: { color: C.discret, fontSize: 16, fontFamily: P.gras },
  nuages: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: '#F4F6FA', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 26, gap: 6 },
  nuagesTexte: { color: C.discret, fontFamily: P.demi, fontSize: 15 },
  panneau: {
    position: 'absolute', backgroundColor: C.foret, color: C.blanc, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 5, fontFamily: P.noir, fontSize: 16, overflow: 'hidden',
  },
  pastilles: { position: 'absolute', right: -8, flexDirection: 'row', gap: 4, backgroundColor: C.blanc, borderRadius: 11, paddingHorizontal: 5, paddingVertical: 4, borderWidth: 1, borderColor: 'rgba(18,41,31,0.15)' },
  dessus: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderWidth: 3 },
  rainure: { position: 'absolute', borderWidth: 2.5 },
  reflet: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.4)', transform: [{ rotate: '-24deg' }] },
  ombreCase: { position: 'absolute', borderRadius: 999, backgroundColor: CARTE.ombre },
  ombreKilo: { position: 'absolute', left: 18, top: 64, width: 54, height: 12, borderRadius: 20, backgroundColor: CARTE.ombre },
  caseTexte: { fontFamily: P.noir, textAlign: 'center' },
  etiquetteObjectif: { backgroundColor: C.objectif, color: C.encre, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, fontSize: 13.5, fontFamily: P.gras, overflow: 'hidden' },
});
