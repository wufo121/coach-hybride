import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Bandeau, Barre, Discret, Lien, Puce, Titre } from '@/components/ui';
import { Tuiles } from '@/components/ui/Tuiles';
import { ZONES_DOULEUR, type CheckIn as Reponses } from '@/core';
import { useApp } from '@/state/store';

type Cle = 'sommeil' | 'courbatures' | 'douleur' | 'stress';
const QUESTIONS: { cle: Cle; titre: string; choix: string[] }[] = [
  { cle: 'sommeil', titre: 'Tu as bien dormi ?', choix: ['Mal', 'Moyen', 'Bien'] },
  { cle: 'courbatures', titre: 'Des courbatures ?', choix: ['Aucune', 'Légères', 'Marquées', 'Fortes'] },
  { cle: 'douleur', titre: 'Une douleur ?', choix: ['Aucune', 'Une gêne', 'Une douleur'] },
  { cle: 'stress', titre: 'Et le stress ?', choix: ['Faible', 'Moyen', 'Élevé'] },
];

/** Le check-in du matin, dans la feuille du parcours : une question à la fois, on touche, on passe à la suivante. */
export function CheckIn() {
  const { validerCheckIn } = useApp();
  const [r, setR] = useState<Partial<Record<Cle, number>>>({});
  const [i, setI] = useState(0);
  const [zoneDemandee, setZoneDemandee] = useState(false);
  const [zone, setZone] = useState<string | undefined>();
  const q = QUESTIONS[i];

  const repondre = (valeur: number) => {
    const suite = { ...r, [q.cle]: valeur };
    setR(suite);
    if (q.cle === 'douleur') {
      setZone(undefined);
      if (valeur > 0) return setZoneDemandee(true);
    }
    if (i + 1 < QUESTIONS.length) return setI(i + 1);
    validerCheckIn({ ...(suite as unknown as Reponses), zoneDouleur: (suite.douleur ?? 0) > 0 ? zone : undefined });
  };
  const choisirZone = (z?: string) => { setZone(z); setZoneDemandee(false); setI(i + 1); };
  const retour = () => (zoneDemandee ? setZoneDemandee(false) : setI(i - 1));

  return (
    <View style={{ gap: 14 }}>
      <Bandeau gauche="Check-in du matin" droite={`${i + 1} sur ${QUESTIONS.length}`} />
      <Barre ratio={(i + 1) / QUESTIONS.length} hauteur={8} />
      <Titre taille={30}>{zoneDemandee ? 'Où ça ?' : q.titre}</Titre>
      {zoneDemandee ? (
        <View style={{ gap: 8 }}>
          <Tuiles unique serre colonnes={3} choix={ZONES_DOULEUR} choisis={zone ? [zone] : []} onChoix={choisirZone} />
          <Puce libelle="Ailleurs" onPress={() => choisirZone()} />
        </View>
      ) : (
        <View style={q.choix.length > 3 ? s.grille : s.rang}>
          {q.choix.map((libelle, n) => (
            <View key={libelle} style={q.choix.length > 3 ? s.moitie : { flex: 1 }}>
              <Puce haute libelle={libelle} actif={r[q.cle] === n} onPress={() => repondre(n)} />
            </View>
          ))}
        </View>
      )}
      {i > 0 || zoneDemandee ? <Lien titre="Revenir" onPress={retour} /> : <Discret style={{ textAlign: 'center' }}>Quatre réponses, et ta séance s'adapte à ta forme.</Discret>}
    </View>
  );
}

const s = StyleSheet.create({
  rang: { flexDirection: 'row', gap: 8 },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moitie: { flexGrow: 1, flexBasis: '45%' },
});
