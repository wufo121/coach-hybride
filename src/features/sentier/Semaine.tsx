import { StyleSheet, Text, View } from 'react-native';

import { Bandeau, Bouton, Discret, Texte, Titre } from '@/components/ui';
import { SymboleEffort } from '@/components/ui/SymboleEffort';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { JOURS, pluriel, SEANCES, type IdSeance } from '@/core';
import { useApp } from '@/state/store';

const ETATS = { faite: 'Faite', sautee: 'Sautée', recup: 'Récup faite' } as const;

/** La semaine en un coup d'œil : ce qui est fait, et ce qui reste, avec un jour proposé. */
export function Semaine({ fermer }: { fermer: () => void }) {
  const { semaine, etat } = useApp();
  if (!semaine) return null;
  const { total, faites, passees, aVenir } = semaine;
  const ligne = (cle: string, jour: string, id: IdSeance, detail: string, fait: boolean) => (
    <View key={cle} accessible style={s.ligne}>
      <Text style={[s.jour, !fait && { color: C.discret }]}>{jour}</Text>
      <SymboleEffort type={SEANCES[id].type} taille={16} />
      <View style={{ flex: 1 }}>
        <Texte style={{ fontFamily: P.gras }}>{SEANCES[id].nom}</Texte>
        <Discret>{detail}</Discret>
      </View>
      {fait ? <Text style={s.coche}>✓</Text> : null}
    </View>
  );
  return (
    <View style={{ gap: 14 }}>
      <Bandeau gauche="Ma semaine" droite={`${faites} sur ${total}`} />
      <Titre taille={28}>{aVenir.length ? `Encore ${pluriel(aVenir.length, 'séance')}` : 'Semaine bouclée'}</Titre>
      <View>
        {passees.map((x, i) => ligne(`p${i}`, JOURS[x.jour].slice(0, 3), x.id, ETATS[x.etat], x.etat !== 'sautee'))}
        {aVenir.map((x, i) => ligne(`a${i}`, x.jour === null ? '…' : x.jour === etat.suivi.jourSemaine ? 'Auj.' : JOURS[x.jour].slice(0, 3), x.id, x.jour === null ? 'Si tu as le temps, sans rattraper' : `${SEANCES[x.id].dureeMin} min`, false))}
      </View>
      <Discret>Les jours sont une proposition : fais tes séances quand tu veux. La semaine repart lundi.</Discret>
      <Bouton titre="Retour" variante="contour" onPress={fermer} />
    </View>
  );
}

const s = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, borderBottomWidth: 1, borderColor: C.ligne },
  jour: { width: 42, color: C.nuit, fontFamily: P.gras, fontSize: 15 },
  coche: { color: C.accent, fontFamily: P.gras, fontSize: 20 },
});
