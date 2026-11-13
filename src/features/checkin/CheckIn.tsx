import { useState } from 'react';
import { View } from 'react-native';

import { Barre, Bouton, Ecran, Puce, Puces, Texte, Titre } from '@/components/ui';
import { KiloDit } from '@/components/ui/Kilo';
import type { CheckIn as Reponses } from '@/core';
import { useApp } from '@/state/store';

const QUESTIONS: { cle: 'sommeil' | 'courbatures' | 'douleur' | 'stress'; titre: string; choix: string[] }[] = [
  { cle: 'sommeil', titre: 'Sommeil', choix: ['Mauvais', 'Moyen', 'Bon'] },
  { cle: 'courbatures', titre: 'Courbatures', choix: ['Aucune', 'Légères', 'Marquées', 'Fortes'] },
  { cle: 'douleur', titre: 'Douleur', choix: ['Aucune', 'Gêne', 'Douleur'] },
  { cle: 'stress', titre: 'Stress', choix: ['Faible', 'Moyen', 'Élevé'] },
];
const ZONES = ['Genou', 'Dos', 'Épaule', 'Cheville', 'Hanche', 'Mollet'];

/** Le check-in du matin : 4 réponses, puis le feu du jour. */
export function CheckIn() {
  const { validerCheckIn } = useApp();
  const [r, setR] = useState<Partial<Record<string, number>>>({});
  const [zone, setZone] = useState<string | undefined>();
  const faites = QUESTIONS.filter((q) => r[q.cle] !== undefined).length;

  return (
    <Ecran>
      <Titre taille={56}>Check-in</Titre>
      <Barre ratio={faites / 4} hauteur={6} />
      <KiloDit texte="Bien dormi ? Dis-moi tout, quatre réponses suffisent." />
      {QUESTIONS.map((q) => (
        <View key={q.cle} style={{ gap: 10 }}>
          <Texte style={{ fontSize: 18, fontWeight: '700' }}>{q.titre}</Texte>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {q.choix.map((libelle, i) => <Puce key={libelle} etire libelle={libelle} actif={r[q.cle] === i} onPress={() => setR({ ...r, [q.cle]: i })} />)}
          </View>
          {q.cle === 'douleur' && (r.douleur ?? 0) > 0 ? (
            <Puces>{ZONES.map((z) => <Puce key={z} libelle={z} actif={zone === z} onPress={() => setZone(z)} />)}</Puces>
          ) : null}
        </View>
      ))}
      <Bouton
        titre="Mon feu du jour" variante="clair" inactif={faites < 4}
        onPress={() => validerCheckIn({ ...(r as unknown as Reponses), zoneDouleur: (r.douleur ?? 0) > 0 ? zone : undefined })}
      />
    </Ecran>
  );
}
