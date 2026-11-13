import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bouton, Compteur, Discret, HAUT_WEB, Ligne, Puce, Puces, Texte, Titre } from '@/components/ui';
import { Kilo } from '@/components/ui/Kilo';
import { C, CARTE } from '@/constants/couleurs';
import { BottomTabInset } from '@/constants/theme';
import {
  biomeDeLaZone, CASES_PAR_ZONE, casesPour, etapeDeLaCase, nomEtape, nomZone, pluriel, zoneDeLaCase,
} from '@/core';
import { useApp } from '@/state/store';

import { BordNuages, Deplace, Flotte, Pulsation } from './Animations';
import { Chemin } from './Chemin';
import { Decor, SOLS } from './Decor';
import { cheminX, PAS } from './geometrie';
import { kilo } from './kilo';

/**
 * La carte : un chemin qui monte, une case par séance, des zones qui se découvrent.
 * Dessinée en SVG « 2,5D » (faces claires et sombres, ombres au sol), avec de petites animations.
 */
export function Carte() {
  const app = useApp();
  const { etat, modeDev, blocage } = app;
  const parSemaine = app.casesParSemaine;
  const [largeur, setLargeur] = useState(360);
  const [formulaire, setFormulaire] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const profil = etat.profil!;
  const c = etat.caseActuelle;

  // Géométrie : on affiche les 3 dernières zones, puis les nuages.
  // En dev : toute la carte, de la case 1 jusqu'au dernier objectif, sans nuages.
  const zone = zoneDeLaCase(c);
  const zoneBas = modeDev ? 0 : Math.max(0, zone - 2);
  const zoneHaute = modeDev ? Math.max(zone + 1, ...etat.objectifs.map((o) => zoneDeLaCase(o.caseCible))) : zone;
  const zonesVisibles = Array.from({ length: zoneHaute - zoneBas + 1 }, (_, i) => zoneBas + i);
  const premiere = zoneBas * CASES_PAR_ZONE;
  const derniere = (zoneHaute + 1) * CASES_PAR_ZONE - 1;
  const tBas = zoneBas ? premiere - 0.8 : -1.3;
  const tNuages = derniere + 0.55;
  const hauteur = (tNuages + 1.7 - tBas) * PAS;
  const x = useCallback((t: number) => cheminX(t, largeur), [largeur]);
  const y = useCallback((t: number) => hauteur - (t - tBas) * PAS, [hauteur, tBas]);

  // Le message s'efface quand on avance d'une case.
  useEffect(() => setInfo(null), [c]);

  // Kilo reste sur son ancienne case tant que la séance est ouverte, puis saute sur la nouvelle
  // une fois revenu sur la carte (petit délai : le temps que l'écran de séance se ferme).
  const [caseKilo, setCaseKilo] = useState(kilo.caseVue ?? c);
  useEffect(() => {
    if (etat.seanceEnCours) return;
    const id = setTimeout(() => { setCaseKilo(c); kilo.caseVue = c; }, 450);
    return () => clearTimeout(id);
  }, [c, etat.seanceEnCours]);

  // On montre la case actuelle : quand on avance, et la première fois que la carte a sa taille.
  const centree = useRef(false);
  const montrerCase = (anime: boolean) => defilement.current?.scrollTo({ y: Math.max(0, y(c) - 470), animated: anime });
  useEffect(() => {
    const id = setTimeout(() => montrerCase(true), 80);
    return () => clearTimeout(id);
  }, [c, largeur]);

  const prochain = app.prochain;
  const caches = etat.objectifs.filter((o) => o.caseCible > derniere).sort((a, b) => a.caseCible - b.caseCible).slice(0, 3);
  const objectifDe = (g: number) => etat.objectifs.find((o) => o.caseCible === g);

  // La case actuelle s'affiche dans l'en-tête : sur la carte, son étiquette recouvrait les cases voisines.

  const toucher = (g: number) => {
    const o = objectifDe(g);
    const nom = `Case ${g + 1} : ${o ? `objectif ${o.libelle} · ` : ''}${nomEtape(etapeDeLaCase(profil, g))}`;
    if (g < c) return setInfo(etat.casesSautees.includes(g) ? `${nom} · sautée, sans points` : `${nom} · faite ✓`);
    if (g > c) return setInfo(`${nom} · à venir. Termine d'abord la case ${c + 1}.`);
    if (modeDev) return app.demarrerCaseDev();
    // Chaque blocage a sa phrase, affichée en gros sous l'en-tête.
    if (app.enPause) return setInfo('Plan en pause : repose-toi. Pour reprendre, va dans Aujourd\'hui.');
    if (app.feuRouge) return setInfo(`${app.feuRouge.texte} (Dans Aujourd'hui.)`);
    if (blocage) return setInfo(`${blocage} (En démo : « passer au jour suivant » dans Aujourd'hui.)`);
    if (etat.repos) return setInfo("Pas envie aujourd'hui, c'est noté. Pour t'entraîner quand même : « Finalement, je m'entraîne » dans Aujourd'hui.");
    if (!app.feu) return setInfo("Fais d'abord ton check-in (onglet Aujourd'hui) : il adapte la séance à ta forme.");
    return app.demarrerSeance();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.encre }} edges={['top']}>
      <ScrollView ref={defilement} onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
        onContentSizeChange={() => { if (!centree.current) { centree.current = true; montrerCase(false); } }} contentContainerStyle={{ paddingBottom: BottomTabInset + 30 }}>
        <View style={{ height: hauteur, overflow: 'hidden', backgroundColor: SOLS[biomeDeLaZone(zoneBas)] }}>
          {zonesVisibles.map((zi) => (
            <View key={zi} style={{ position: 'absolute', left: 0, right: 0, top: y(zi * CASES_PAR_ZONE + 4.5), height: CASES_PAR_ZONE * PAS }}>
              <Decor zone={zi} largeur={largeur} />
            </View>
          ))}

          <Chemin largeur={largeur} hauteur={hauteur} debut={zoneBas ? tBas : -0.9} fin={tNuages} actuelle={c} x={x} y={y} />

          {/* Les nuages cachent la zone suivante (pas en dev : toute la carte est visible). */}
          {modeDev ? null : (
            <>
              <View style={[s.nuages, { height: y(tNuages) - 20 }]}>
                <Titre taille={28} style={{ color: C.encre }}>Zone {zone + 2}</Titre>
                <Text style={s.nuagesTexte}>Encore {pluriel((zone + 1) * CASES_PAR_ZONE - c, 'case')} pour la découvrir</Text>
                {caches.map((o) => <Text key={o.id} style={s.etiquetteObjectif}>★ {o.libelle} · dans {pluriel(o.caseCible - c, 'case')}</Text>)}
              </View>
              <BordNuages largeur={largeur} y={y(tNuages) - 20} />
            </>
          )}

          {zonesVisibles.map((zi) => {
            const t = zi ? zi * CASES_PAR_ZONE - 0.5 : -0.95;
            return <Text key={zi} style={[s.panneau, { top: y(t) - 16 }, x(t) > largeur / 2 ? { left: 12 } : { right: 12 }]}>{nomZone(zi).toUpperCase()}</Text>;
          })}

          {Array.from({ length: derniere - premiere + 1 }, (_, i) => premiere + i).map((g) => {
            const o = objectifDe(g);
            const etatCase = g < c ? (etat.casesSautees.includes(g) ? 'sautee' : 'faite') : g === c ? 'encours' : 'avenir';
            const nbEfforts = etapeDeLaCase(profil, g).efforts.length;
            const debutSemaine = g > 0 && g % parSemaine === 0;
            const aGauche = x(g) > largeur / 2;
            return (
              <View key={g}>
                <Case3D
                  x={x(g)} y={y(g)} etat={etatCase} objectif={!!o}
                  libelle={`Case ${g + 1}${o ? `, objectif ${o.libelle}` : ''}, ${nomEtape(etapeDeLaCase(profil, g))}`}
                  texte={o ? '★' : etatCase === 'faite' ? '✓' : etatCase === 'sautee' ? '↷' : String(g + 1)}
                  efforts={nbEfforts}
                  faits={etatCase === 'faite' ? nbEfforts : etatCase === 'encours' ? etat.effortsCase.length : 0}
                  onPress={() => toucher(g)}
                />
                {debutSemaine && !o ? (
                  <Text style={[s.semaine, { top: y(g) - 13 }, aGauche ? { right: largeur - x(g) + 44 } : { left: x(g) + 44 }]}>Semaine {g / parSemaine + 1}</Text>
                ) : null}
                {o && g !== c ? (
                  <Text style={[s.etiquetteObjectif, { position: 'absolute', top: y(g) - 16, maxWidth: 150 }, aGauche ? { right: largeur - x(g) + 40 } : { left: x(g) + 40 }]}>
                    {o.libelle}{g > c ? ` · dans ${pluriel(g - c, 'case')}` : ''}
                  </Text>
                ) : null}
              </View>
            );
          })}

          {/* Kilo attend sur la case actuelle, et y saute quand on avance. */}
          <Deplace x={x(caseKilo) > largeur / 2 ? x(caseKilo) - 104 : x(caseKilo) + 40} y={y(caseKilo) - 44} cle={caseKilo}>
            <Flotte>
              <View style={s.ombreKilo} />
              <Kilo taille={66} dort={!!blocage} />
            </Flotte>
          </Deplace>
        </View>
      </ScrollView>

      {/* Le rond jaune : nombre de cases jusqu'au prochain objectif. Le toucher ouvre les objectifs. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={prochain ? `Objectif ${prochain.libelle} : encore ${pluriel(prochain.caseCible - c, 'case')}` : 'Ajouter un objectif'}
        onPress={() => setFormulaire(true)}
        style={({ pressed }) => [s.rond, { top: 12 + HAUT_WEB }, pressed && { transform: [{ translateY: 3 }] }]}>
        <Text style={s.rondEtoile}>★</Text>
        <Text style={s.rondNombre}>{prochain ? prochain.caseCible - c : '+'}</Text>
      </Pressable>

      {/* Le message d'une case touchée (faite, à venir, ou pourquoi elle est bloquée). */}
      {info ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Fermer le message" onPress={() => setInfo(null)} style={[s.info, { top: 12 + HAUT_WEB }]}>
          <Text style={s.infoTexte}>{info}</Text>
          <Text style={s.infoFermer}>✕</Text>
        </Pressable>
      ) : null}

      {formulaire ? <FormulaireObjectif fermer={() => setFormulaire(false)} /> : null}
    </SafeAreaView>
  );
}

const TRANCHE = 7; // épaisseur de la case, en points

/** Une case en relief : la face du dessus, la tranche plus sombre, l'ombre au sol. Elle s'enfonce quand on appuie. */
function Case3D({ x, y, etat, objectif, libelle, texte, efforts, faits, onPress }: {
  x: number; y: number; etat: 'faite' | 'sautee' | 'encours' | 'avenir'; objectif: boolean; libelle: string; texte: string;
  /** Nombre d'efforts de la case (2 = case double) et combien sont faits. */
  efforts: number; faits: number; onPress: () => void;
}) {
  const t = objectif ? 70 : etat === 'encours' ? 68 : 60;
  const dessus = objectif ? C.objectif : etat === 'faite' ? CARTE.caseFaite : etat === 'sautee' ? CARTE.caseSautee : etat === 'encours' ? C.accent : CARTE.caseAVenir;
  const tranche = objectif ? CARTE.caseObjectifTranche : etat === 'faite' ? CARTE.caseFaiteTranche : etat === 'sautee' ? CARTE.caseSauteeTranche : etat === 'encours' ? CARTE.caseEnCoursTranche : CARTE.caseAVenirTranche;
  const couleurTexte = objectif ? C.encre : etat === 'avenir' ? '#5B5F6A' : C.ivoire;
  return (
    <View style={{ position: 'absolute', left: x - t / 2, top: y - t / 2, width: t, height: t + TRANCHE }}>
      <View style={[s.ombreCase, { width: t * 0.92, height: t * 0.26, left: t * 0.04, top: t + TRANCHE - t * 0.15 }]} />
      {/* L'anneau qui pulse, centré sur la case entière (face + tranche). */}
      {etat === 'encours' || (objectif && etat === 'avenir') ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: -2, top: TRANCHE / 2 - 2 }}>
          <Pulsation taille={t + 4} couleur={etat === 'encours' ? C.accent : C.objectif} />
        </View>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel={libelle} onPress={onPress} style={{ width: t, height: t + TRANCHE }}>
        {({ pressed }) => (
          <>
            <View style={{ position: 'absolute', top: TRANCHE, width: t, height: t, borderRadius: t / 2, backgroundColor: tranche }} />
            <View style={[s.dessus, { top: pressed ? TRANCHE - 2 : 0, width: t, height: t, borderRadius: t / 2, backgroundColor: dessus }]}>
              <View style={[s.reflet, { width: t * 0.42, height: t * 0.16, top: t * 0.1, left: t * 0.18 }]} />
              <Text style={[s.caseTexte, { color: couleurTexte }]}>{texte}</Text>
            </View>
            {/* Case double : 2 pastilles, remplies au fur et à mesure des efforts. */}
            {efforts > 1 ? (
              <View style={[s.pastilles, { top: (pressed ? TRANCHE - 2 : 0) - 10, left: t - 36 }]}>
                {Array.from({ length: efforts }, (_, i) => (
                  <View key={i} style={[s.pastille, i < faits && s.pastillePleine]}>
                    {i < faits ? <Text style={s.pastilleCoche}>✓</Text> : null}
                  </View>
                ))}
              </View>
            ) : null}
          </>
        )}
      </Pressable>
    </View>
  );
}

type Type = 'course' | 'poids' | 'force';
const TEMPS: Record<string, number> = { '5 km': 20, '10 km': 40, Semi: 90, Marathon: 195 };
const duree = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}` : `${min} min`);

/** Le formulaire qui place un objectif sur la carte. */
function FormulaireObjectif({ fermer }: { fermer: () => void }) {
  const { etat, ajouterObjectif, supprimerObjectif } = useApp();
  const profil = etat.profil!;
  const [type, setType] = useState<Type>('course');
  const [distance, setDistance] = useState('10 km');
  const [minutes, setMinutes] = useState(40);
  const [poids, setPoids] = useState(profil.poidsCibleKg);
  const [exercice, setExercice] = useState('Squat');
  const [charge, setCharge] = useState(120);
  const [jours, setJours] = useState(28);
  const libelle = type === 'course' ? `${distance} en ${duree(minutes)}` : type === 'poids' ? `Peser ${poids} kg` : `${exercice} à ${String(charge).replace('.', ',')} kg`;
  const cases = casesPour(jours, profil.seancesParSemaine);

  return (
    <View style={s.feuille}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: BottomTabInset + 30 }}>
        <View style={s.rang}><Titre taille={26}>Nouvel objectif</Titre><Puce libelle="Fermer" onPress={fermer} /></View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {([['course', 'Course'], ['poids', 'Poids'], ['force', 'Force']] as const).map(([cle, nom]) => <Puce key={cle} etire libelle={nom} actif={type === cle} onPress={() => setType(cle)} />)}
        </View>
        {type === 'course' ? (
          <>
            <Puces>{Object.keys(TEMPS).map((d) => <Puce key={d} libelle={d} actif={distance === d} onPress={() => { setDistance(d); setMinutes(TEMPS[d]); }} />)}</Puces>
            <Compteur libelle="Temps visé" valeur={duree(minutes)} onMoins={() => setMinutes(Math.max(10, minutes - 1))} onPlus={() => setMinutes(minutes + 1)} />
          </>
        ) : type === 'poids' ? (
          <Compteur libelle="Poids visé" valeur={`${poids} kg`} onMoins={() => setPoids(poids - 1)} onPlus={() => setPoids(poids + 1)} />
        ) : (
          <>
            <Puces>{['Squat', 'Développé couché', 'Soulevé de terre'].map((e) => <Puce key={e} libelle={e} actif={exercice === e} onPress={() => setExercice(e)} />)}</Puces>
            <Compteur libelle="Charge visée" valeur={`${String(charge).replace('.', ',')} kg`} onMoins={() => setCharge(Math.max(20, charge - 2.5))} onPlus={() => setCharge(charge + 2.5)} />
          </>
        )}
        <Compteur libelle="Dans" valeur={`${jours} jours`} onMoins={() => setJours(Math.max(7, jours - 7))} onPlus={() => setJours(jours + 7)} />
        <Text style={s.jaune}>★ {libelle} · case {etat.caseActuelle + cases + 1}, dans {pluriel(cases, 'séance')}</Text>
        <Bouton titre="Placer sur la carte" onPress={() => { ajouterObjectif(libelle, type, jours); fermer(); }} />
        {etat.objectifs.map((o) => (
          <Ligne key={o.id}>
            <Texte style={{ flex: 1, fontWeight: '600' }}>{o.libelle}</Texte>
            <Discret>case {o.caseCible + 1}</Discret>
            {o.id === 'course' ? null : <Puce libelle="✕" onPress={() => supprimerObjectif(o.id)} />}
          </Ligne>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  rang: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  jaune: { color: C.objectif, fontSize: 14, fontWeight: '700' },
  info: { position: 'absolute', left: 14, right: 92, flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: C.encre2, borderColor: C.accent, borderWidth: 2, borderRadius: 16, padding: 12 },
  rond: {
    position: 'absolute', right: 14, width: 66, height: 66, borderRadius: 33, backgroundColor: C.objectif,
    alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: C.blanc,
    borderBottomWidth: 8, borderBottomColor: CARTE.caseObjectifTranche,
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  rondEtoile: { color: C.encre, fontSize: 12, lineHeight: 13, fontWeight: '900' },
  rondNombre: { color: C.encre, fontSize: 24, lineHeight: 26, fontWeight: '900' },
  infoTexte: { flex: 1, color: C.ivoire, fontSize: 15, fontWeight: '600', lineHeight: 21 },
  infoFermer: { color: C.discretSombre, fontSize: 16, fontWeight: '700' },
  nuages: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: '#F4F6FA', alignItems: 'center', paddingTop: 16, gap: 6, zIndex: 2 },
  nuagesTexte: { color: C.encre, fontWeight: '700', fontSize: 15 },
  panneau: { position: 'absolute', backgroundColor: C.encre, color: C.ivoire, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, fontWeight: '900', fontSize: 15, overflow: 'hidden', borderBottomWidth: 4, borderColor: '#000000' },
  pastilles: { position: 'absolute', flexDirection: 'row', gap: 3, backgroundColor: C.encre, borderRadius: 10, paddingHorizontal: 5, paddingVertical: 4, borderWidth: 2, borderColor: C.blanc },
  pastille: { width: 15, height: 15, borderRadius: 8, borderWidth: 2, borderColor: 'rgba(255,255,255,0.55)', alignItems: 'center', justifyContent: 'center' },
  pastillePleine: { backgroundColor: C.ivoire, borderColor: C.ivoire },
  pastilleCoche: { color: C.encre, fontSize: 10, fontWeight: '900', lineHeight: 12 },
  semaine: { position: 'absolute', backgroundColor: 'rgba(14,15,18,0.78)', color: C.ivoire, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 4, fontSize: 12.5, fontWeight: '800', overflow: 'hidden' },
  dessus: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: 'rgba(255,255,255,0.92)' },
  reflet: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.3)' },
  ombreCase: { position: 'absolute', borderRadius: 999, backgroundColor: CARTE.ombre },
  ombreKilo: { position: 'absolute', left: 14, top: 50, width: 40, height: 10, borderRadius: 20, backgroundColor: CARTE.ombre },
  caseTexte: { fontSize: 21, fontWeight: '900' },
  etiquetteObjectif: { backgroundColor: C.objectif, color: C.encre, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, fontSize: 13.5, fontWeight: '700', overflow: 'hidden' },
  feuille: { position: 'absolute', left: 0, right: 0, bottom: 0, top: 90, backgroundColor: '#14161B', borderTopLeftRadius: 28, borderTopRightRadius: 28 },
});
