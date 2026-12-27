import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';

// Les graphiques de Progrès, en SVG. Règles : traits fins (2 px), une seule échelle,
// grille discrète, peu d'étiquettes ; on touche une semaine pour voir ses valeurs.

const H = 150; // hauteur du tracé
const M = { haut: 14, bas: 22, gauche: 6, droite: 34 };
const GRILLE = 'rgba(18,41,31,0.09)';
const PLAN = 'rgba(18,41,31,0.5)';

const etiquette = (i: number, n: number) => (i === n - 1 ? 'Cette sem.' : `S-${n - 1 - i}`);

/** Zone tactile par semaine + bulle de la semaine choisie. */
function useChoix() {
  const [choix, setChoix] = useState<number | null>(null);
  return { choix, basculer: (i: number) => setChoix((c) => (c === i ? null : i)) };
}

function Colonnes({ n, largeur, basculer, libelle }: { n: number; largeur: number; basculer: (i: number) => void; libelle: (i: number) => string }) {
  const pas = (largeur - M.gauche - M.droite) / n;
  return (
    <View style={[StyleSheet.absoluteFill, { flexDirection: 'row', paddingLeft: M.gauche, paddingRight: M.droite }]}>
      {Array.from({ length: n }, (_, i) => (
        <Pressable key={i} accessibilityRole="button" accessibilityLabel={libelle(i)} onPress={() => basculer(i)} style={{ width: pas, height: '100%' }} />
      ))}
    </View>
  );
}

/**
 * Régularité : jours d'entraînement cumulés (ta courbe) contre le plan (pointillés).
 * `parSemaine[i]` = jours faits la semaine i (la dernière = cette semaine).
 */
export function CourbeAvancement({ parSemaine, plan }: { parSemaine: number[]; plan: number }) {
  const [largeur, setLargeur] = useState(320);
  const { choix, basculer } = useChoix();
  const n = parSemaine.length;
  const cumul = parSemaine.reduce<number[]>((a, v) => [...a, (a[a.length - 1] ?? 0) + v], []);
  const prevu = parSemaine.map((_, i) => (i + 1) * plan);
  const max = Math.max(1, ...cumul, ...prevu) * 1.1;
  const w = largeur - M.gauche - M.droite;
  const x = (i: number) => M.gauche + (n === 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v: number) => M.haut + (1 - v / max) * H;
  const trace = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const aire = `${trace(cumul)} L${x(n - 1)} ${y(0)} L${x(0)} ${y(0)} Z`;
  const libelle = (i: number) => `${etiquette(i, n)} : ${cumul[i]} jours d'entraînement, plan ${prevu[i]}`;

  return (
    <View>
      <View style={s.legende}>
        <View style={s.cle}><View style={[s.trait, { backgroundColor: C.accent }]} /><Text style={s.legendeTexte}>Toi</Text></View>
        <View style={s.cle}><View style={[s.trait, { backgroundColor: PLAN, height: 2 }]} /><Text style={s.legendeTexte}>Le plan</Text></View>
      </View>
      <Text style={s.bulle}>{choix !== null ? libelle(choix) : ''}</Text>
      <View onLayout={(e) => setLargeur(e.nativeEvent.layout.width)} accessible accessibilityLabel={`Avancement : ${cumul[n - 1]} jours d'entraînement, le plan en prévoit ${prevu[n - 1]}`}>
        <Svg width={largeur} height={H + M.haut + M.bas}>
          {[0.25, 0.5, 0.75, 1].map((f) => <Line key={f} x1={M.gauche} x2={largeur - M.droite} y1={y(max * f / 1.1)} y2={y(max * f / 1.1)} stroke={GRILLE} strokeWidth={1} />)}
          <Line x1={M.gauche} x2={largeur - M.droite} y1={y(0)} y2={y(0)} stroke="rgba(18,41,31,0.3)" strokeWidth={1} />
          <Path d={aire} fill={C.accent} opacity={0.18} />
          <Path d={trace(prevu)} stroke={PLAN} strokeWidth={2} strokeDasharray="5 5" fill="none" />
          <Path d={trace(cumul)} stroke={C.accent} strokeWidth={2.5} strokeLinejoin="round" fill="none" />
          {choix !== null ? <Line x1={x(choix)} x2={x(choix)} y1={M.haut} y2={y(0)} stroke="rgba(18,41,31,0.35)" strokeWidth={1} /> : null}
          {cumul.map((v, i) => <Circle key={i} cx={x(i)} cy={y(v)} r={choix === i || i === n - 1 ? 5 : 3} fill={C.accent} stroke={C.papier} strokeWidth={2} />)}
        </Svg>
        {/* Étiquettes : la valeur finale à droite, et les semaines en bas. */}
        <Text style={[s.valeur, { top: y(cumul[n - 1]) - 9, left: x(n - 1) + 8 }]}>{cumul[n - 1]}</Text>
        {parSemaine.map((_, i) => (i === 0 || i === n - 1 || n <= 5 ? (
          <Text key={i} style={[s.axeTexte, { position: 'absolute', top: H + M.haut + 4, width: 64, left: Math.max(0, Math.min(largeur - 64, x(i) - 32)) }]}>{etiquette(i, n)}</Text>
        ) : null))}
        <Colonnes n={n} largeur={largeur} basculer={basculer} libelle={libelle} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  legende: { flexDirection: 'row', gap: 16, marginBottom: 4 },
  cle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trait: { width: 18, height: 3, borderRadius: 2 },
  legendeTexte: { color: C.discret, fontSize: 13, fontFamily: P.demi },
  bulle: { color: C.nuit, fontSize: 13, fontFamily: P.gras, minHeight: 18, marginBottom: 4 },
  valeur: { position: 'absolute', color: C.nuit, fontSize: 14, fontFamily: P.gras },
  axe: { position: 'absolute', left: 0, right: 0, top: H + M.haut + 4, flexDirection: 'row' },
  axeTexte: { color: C.discret, fontSize: 11, textAlign: 'center' },
});
