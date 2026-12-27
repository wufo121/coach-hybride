import { Image } from 'expo-image';
import { useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Lien, Puce, Section } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { ICONES } from '@/constants/images';
import { P } from '@/constants/polices';
import { dateLisible, grilleMois, JOURS_COURTS, MOIS, MOIS_COURTS, moisDe, moisDepuis, type Mois, type REPERES } from '@/core';

// Choisir en une touche : une feuille s'ouvre en bas, on touche une valeur, elle se referme.

/** Un champ à toucher : son nom, et la réponse (ou « Choisir »). `compact` : une tuile, à mettre côte à côte. */
export function Champ({ libelle, valeur, detail, onPress, compact, icone }: { icone: (typeof REPERES)[number]; libelle: string; valeur: string | null; detail?: string; onPress: () => void; compact?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${libelle} : ${valeur ?? 'à choisir'}${detail ? `, ${detail}` : ''}`} onPress={onPress}
      style={({ pressed }) => [s.champ, compact && s.tuile, pressed && { opacity: 0.7 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: compact ? 5 : 10 }}>
        <Image source={ICONES[icone]} contentFit="contain" style={{ width: compact ? 26 : 38, aspectRatio: 1 }} />
        <Text style={s.libelle}>{libelle}</Text>
      </View>
      <View style={compact ? undefined : { flex: 1, alignItems: 'flex-end' }}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[s.valeur, compact && valeur ? s.nombre : null, !valeur && { color: C.accent }]}>{valeur ?? 'Choisir'}</Text>
        {detail ? <Text style={s.libelle}>{detail}</Text> : null}
      </View>
    </Pressable>
  );
}

/** La feuille du bas. Toucher à côté la referme. */
export function FeuilleBas({ titre, fermer, children }: { titre: string; fermer: () => void; children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  return (
    <Modal transparent animationType="slide" onRequestClose={fermer}>
      <View style={s.fond}>
        <Pressable accessibilityLabel="Fermer la liste" style={{ flex: 1 }} onPress={fermer} />
        <View style={[s.feuille, { maxHeight: height * 0.92, paddingBottom: bottom + 12 }]}>
          <View style={s.tete}><View style={{ flex: 1 }}><Section>{titre}</Section></View><Puce libelle="Fermer" onPress={fermer} /></View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const COLONNES = 5, CASE = 54, ECART = 8;
/** Des nombres à toucher. La liste s'ouvre devant `valeur`, sinon devant `repere`, sans rien choisir. */
export function ListeNombres({ valeurs, valeur, repere, unite, choisir }: { valeurs: number[]; valeur: number | null; repere: number; unite: string; choisir: (v: number) => void }) {
  const liste = useRef<ScrollViewInstance>(null);
  const place = useRef(false);
  const devant = Math.max(0, valeurs.indexOf(valeur ?? repere));
  const rangees = Array.from({ length: Math.ceil(valeurs.length / COLONNES) }, (_, i) => valeurs.slice(i * COLONNES, (i + 1) * COLONNES));
  return (
    <ScrollView ref={liste} style={{ maxHeight: 6.5 * (CASE + ECART) }} contentContainerStyle={{ gap: ECART, paddingHorizontal: 20 }}
      onContentSizeChange={() => {
        if (place.current) return;
        place.current = true;
        liste.current?.scrollTo({ y: Math.max(0, (Math.floor(devant / COLONNES) - 2.5) * (CASE + ECART)), animated: false });
      }}>
      {rangees.map((r) => (
        <View key={r[0]} style={{ flexDirection: 'row', gap: ECART }}>
          {Array.from({ length: COLONNES }, (_, i) => {
            const v = r[i];
            if (v === undefined) return <View key={i} style={{ flex: 1 }} />;
            const actif = v === valeur;
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${v} ${unite}`} accessibilityState={{ selected: actif }} onPress={() => choisir(v)}
                style={({ pressed }) => [s.case, (actif || pressed) && { backgroundColor: C.accent }]}>
                {({ pressed }) => <Text style={[s.caseTexte, (actif || pressed) && { color: C.blanc }]}>{v}</Text>}
              </Pressable>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

const PAR_PAGE = 12;
const memeMois = (a: Mois, b: Mois) => a.annee === b.annee && a.mois === b.mois;
/** L'agenda : une touche pour le mois, une pour le jour. Les jours avant `min` ne se touchent pas. */
export function Agenda({ valeur, min, choisir }: { valeur: string | null; min: string; choisir: (date: string) => void }) {
  const tous = moisDepuis(min);
  const [vu, setVu] = useState<Mois>(moisDe(valeur && valeur >= min ? valeur : min));
  const [page, setPage] = useState(() => Math.max(0, Math.floor(tous.findIndex((m) => memeMois(m, vu)) / PAR_PAGE)));
  const montres = tous.slice(page * PAR_PAGE, (page + 1) * PAR_PAGE);
  const cases = grilleMois(vu);
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20 }}>
      <View style={s.mois}>
        {montres.map((m, i) => {
          const actif = memeMois(m, vu);
          return (
            <Pressable key={`${m.annee}-${m.mois}`} accessibilityRole="button" accessibilityLabel={`${MOIS[m.mois]} ${m.annee}`} accessibilityState={{ selected: actif }} onPress={() => setVu(m)}
              style={[s.unMois, actif && { backgroundColor: C.nuit }]}>
              <Text style={[s.moisTexte, actif && { color: C.blanc }]}>{MOIS_COURTS[m.mois]}</Text>
              {i === 0 || m.mois === 0 ? <Text style={[s.annee, actif && { color: C.blanc }]}>{m.annee}</Text> : null}
            </Pressable>
          );
        })}
      </View>
      <Lien titre={page ? 'Voir les 12 premiers mois' : 'Voir les 12 mois suivants'} onPress={() => { const p = page ? 0 : 1; setPage(p); setVu(tous[p * PAR_PAGE]); }} />
      <Text style={s.titreMois}>{MOIS[vu.mois]} {vu.annee}</Text>
      <View style={s.semaine}>{JOURS_COURTS.map((j, i) => <Text key={i} style={s.jourNom}>{j}</Text>)}</View>
      {/* Toujours six rangées : la feuille ne change pas de hauteur d'un mois à l'autre. */}
      <View style={{ minHeight: 6 * 48 }}>
        {Array.from({ length: cases.length / 7 }, (_, r) => (
          <View key={r} style={s.semaine}>
            {cases.slice(r * 7, r * 7 + 7).map((d, i) => {
              if (!d) return <View key={i} style={s.jour} />;
              const passe = d < min, actif = d === valeur;
              return (
                <Pressable key={i} accessibilityRole="button" accessibilityLabel={dateLisible(d)} accessibilityState={{ disabled: passe, selected: actif }} disabled={passe} onPress={() => choisir(d)}
                  style={({ pressed }) => [s.jour, (actif || pressed) && { backgroundColor: C.accent }]}>
                  {({ pressed }) => <Text style={[s.jourTexte, passe && s.passe, (actif || pressed) && { color: C.blanc }]}>{Number(d.slice(8, 10))}</Text>}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  champ: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 58, borderRadius: 18, backgroundColor: C.craie, paddingHorizontal: 18, paddingVertical: 8 },
  tuile: { flex: 1, flexDirection: 'column', justifyContent: 'center', gap: 0, minHeight: 78, paddingHorizontal: 6 },
  libelle: { color: C.discret, fontFamily: P.demi, fontSize: 14, lineHeight: 19 },
  valeur: { color: C.nuit, fontFamily: P.gras, fontSize: 16, lineHeight: 22 },
  nombre: { fontFamily: P.noir, fontSize: 27, lineHeight: 34 },
  fond: { flex: 1, backgroundColor: 'rgba(18,41,31,0.5)' },
  feuille: { width: '100%', maxWidth: 560, alignSelf: 'center', backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 14, gap: 10 },
  tete: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20 },
  case: { flex: 1, height: CASE, borderRadius: 16, backgroundColor: C.craie, alignItems: 'center', justifyContent: 'center' },
  caseTexte: { color: C.nuit, fontFamily: P.noir, fontSize: 24, lineHeight: 30 },
  mois: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  unMois: { flexBasis: '14.5%', flexGrow: 1, height: 48, borderRadius: 14, backgroundColor: C.craie, alignItems: 'center', justifyContent: 'center' },
  moisTexte: { color: C.nuit, fontFamily: P.demi, fontSize: 14, lineHeight: 18 },
  annee: { color: C.discret, fontFamily: P.demi, fontSize: 11.5, lineHeight: 14 },
  titreMois: { color: C.nuit, fontFamily: P.gras, fontSize: 18, textAlign: 'center', marginBottom: 6 },
  semaine: { flexDirection: 'row' },
  jourNom: { flex: 1, textAlign: 'center', color: C.discret, fontFamily: P.demi, fontSize: 13, lineHeight: 20 },
  jour: { flex: 1, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  jourTexte: { color: C.nuit, fontFamily: P.demi, fontSize: 17 },
  passe: { color: C.discret, opacity: 0.45 },
});
