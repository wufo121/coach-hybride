import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Barre, Bouton, Discret, Lien, Puce } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';

import { mmss, useDecompte } from './temps';

/** Un réglage à gros boutons, facile à toucher entre deux séries. */
export function Reglage({ libelle, valeur, onMoins, onPlus }: { libelle: string; valeur: string; onMoins: () => void; onPlus: () => void }) {
  const bouton = (signe: string, nom: string, action: () => void) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`${nom}, ${libelle}`} onPress={action} style={({ pressed }) => [s.reglageBouton, pressed && { opacity: 0.6 }]}><Text style={s.reglageSigne}>{signe}</Text></Pressable>
  );
  return (
    <View style={s.reglage}>
      {bouton('−', 'Moins', onMoins)}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Text style={s.reglageValeur}>{valeur}</Text>
        <Discret>{libelle}</Discret>
      </View>
      {bouton('+', 'Plus', onPlus)}
    </View>
  );
}

/** Le grand chrono et sa barre. */
export function Chrono({ reste, total }: { reste: number; total: number }) {
  return (
    <>
      <Text accessibilityRole="timer" style={s.chrono}>{mmss(reste)}</Text>
      <Barre ratio={reste / total} hauteur={14} />
    </>
  );
}

/** Le repos entre deux séries : il part tout seul. */
export function Repos({ secondes, onFin }: { secondes: number; onFin: () => void }) {
  const d = useDecompte(secondes, onFin, true);
  return (
    <>
      <Chrono reste={d.reste} total={d.total} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Puce etire libelle="−15 s" onPress={() => d.ajouter(-15)} />
        <Puce etire libelle="+15 s" onPress={() => d.ajouter(15)} />
      </View>
      <Bouton titre="Je suis prêt" onPress={onFin} />
    </>
  );
}

/** Un exercice au temps. `parCote` : la même durée à gauche, puis à droite. `onFin` reçoit les secondes vraiment tenues. */
export function ExerciceAuTemps({ secondes, parCote, onFin }: { secondes: number; parCote?: boolean; onFin: (tenues: number) => void }) {
  const [gauche, setGauche] = useState<number | null>(null);
  if (parCote && gauche === null) return <Compte key="gauche" secondes={secondes} titre="Côté gauche" onFin={setGauche} />;
  return <Compte key="droite" secondes={secondes} titre={parCote ? 'Change de côté : à droite' : undefined} onFin={(t) => onFin(parCote ? Math.round((t + (gauche ?? 0)) / 2) : t)} />;
}

function Compte({ secondes, titre, onFin }: { secondes: number; titre?: string; onFin: (tenues: number) => void }) {
  const d = useDecompte(secondes, () => onFin(secondes));
  return (
    <>
      {titre ? <Text style={s.cote}>{titre}</Text> : null}
      <Chrono reste={d.reste} total={d.total} />
      <Bouton titre={d.actif ? 'Pause' : d.demarre ? 'Reprendre' : 'Lancer le chrono'} onPress={d.actif ? d.pause : d.lancer} />
      {d.demarre ? <Lien titre="J'arrête là" onPress={() => onFin(d.total - d.reste)} /> : null}
    </>
  );
}

export const s = StyleSheet.create({
  cote: { color: C.nuit, fontFamily: P.gras, fontSize: 18, textAlign: 'center' },
  chrono: { color: C.nuit, fontSize: 112, lineHeight: 104, fontFamily: P.noir, fontVariant: ['tabular-nums'], textAlign: 'center' },
  reglage: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.craie, borderRadius: 20, padding: 8 },
  reglageBouton: { width: 60, height: 60, borderRadius: 16, backgroundColor: C.papier, alignItems: 'center', justifyContent: 'center' },
  reglageSigne: { color: C.nuit, fontSize: 28, lineHeight: 34, fontFamily: P.demi },
  reglageValeur: { color: C.nuit, fontSize: 38, lineHeight: 38, fontFamily: P.noir },
});
