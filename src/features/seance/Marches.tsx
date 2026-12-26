import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Kilo } from '@/components/ui/Kilo';
import { Paysage } from '@/components/ui/Paysage';
import { C, CARTE } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { Deplace } from '@/features/carte/Animations';

/** L'exercice en marches : une série faite = une marche. Kilo monte, et se repose entre deux séries. */
export function Marches({ series, serie, repos }: { series: number; serie: number; repos: boolean }) {
  const [{ l, h }, setTaille] = useState({ l: 0, h: 0 });
  const sol = 56;
  const marge = 14;
  const kilo = Math.min(88, h * 0.32);
  const pas = (l - 2 * marge) / series;
  const largeur = Math.min(pas - 6, 96);
  const libre = h - sol - kilo * 0.8 - 70; // place laissée au-dessus pour Kilo et l'en-tête
  const hauteur = (i: number) => (series === 1 ? 52 : 48 + (Math.max(20, libre - 48) * i) / (series - 1));
  const x = (i: number) => marge + pas * i + (pas - largeur) / 2;
  // Pendant le repos, Kilo reste sur la marche qu'il vient de finir.
  const position = Math.max(0, repos ? serie - 1 : serie);
  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e) => setTaille({ l: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      accessible accessibilityRole="image" accessibilityLabel={`${serie} séries faites sur ${series}`}>
      {l ? (
        <Paysage largeur={l} hauteur={h} sol={sol}>
          {Array.from({ length: series }, (_, i) => {
            const faite = i < serie;
            const actuelle = i === serie;
            const [face, dessus] = faite ? [CARTE.caseFaite, '#3E6353'] : actuelle ? [CARTE.caseEnCoursTranche, C.accent] : ['#DFE7DA', C.blanc];
            return (
              <View key={i} style={{ position: 'absolute', left: x(i), bottom: sol - 8, width: largeur, height: hauteur(i), borderTopLeftRadius: 12, borderTopRightRadius: 12, borderBottomLeftRadius: 6, borderBottomRightRadius: 6, backgroundColor: face, alignItems: 'center', overflow: 'hidden' }}>
                <View style={{ height: 11, alignSelf: 'stretch', backgroundColor: dessus }} />
                <Text style={[s.numero, { color: faite || actuelle ? C.blanc : C.foret }]}>{faite ? '✓' : i + 1}</Text>
              </View>
            );
          })}
          <Deplace cle={position} x={x(position) + largeur / 2 - kilo / 2} y={h - sol + 8 - hauteur(position) - kilo * 0.77}>
            <Kilo taille={kilo} humeur={repos ? 'content' : 'effort'} />
          </Deplace>
        </Paysage>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({ numero: { fontFamily: P.noir, fontSize: 24, lineHeight: 28, marginTop: 2 } });
