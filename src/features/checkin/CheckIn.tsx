import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Bandeau, Barre, Discret, Lien, Puce, Puces, Texte, Titre } from '@/components/ui';
import { pluriel, taZone, type CheckIn as Reponses } from '@/core';
import { useApp } from '@/state/store';

type Cle = 'sommeil' | 'courbatures' | 'douleur' | 'stress';
const QUESTIONS: { cle: Cle; titre: string; choix: string[] }[] = [
  { cle: 'sommeil', titre: 'Tu as bien dormi ?', choix: ['Mal', 'Moyen', 'Bien'] },
  { cle: 'courbatures', titre: 'Des courbatures ?', choix: ['Aucune', 'Légères', 'Marquées', 'Fortes'] },
  { cle: 'douleur', titre: 'Une douleur ?', choix: ['Aucune', 'Une gêne', 'Une douleur'] },
  { cle: 'stress', titre: 'Et le stress ?', choix: ['Faible', 'Moyen', 'Élevé'] },
];
const ZONES = ['Genou', 'Dos', 'Épaule', 'Cheville', 'Hanche', 'Mollet'];

/** Le check-in du matin, dans la feuille du parcours : une question à la fois, on touche, on passe à la suivante. */
export function CheckIn() {
  const { validerCheckIn, douleur, deRetour } = useApp();
  const [r, setR] = useState<Partial<Record<Cle, number>>>({});
  const [i, setI] = useState(0);
  const [zoneDemandee, setZoneDemandee] = useState(false);
  const [zone, setZone] = useState<string | undefined>();
  // Une douleur récente : on demande de ses nouvelles, avant tout le reste, plutôt que de repartir de zéro.
  const questions = douleur
    ? [{ cle: 'douleur' as const, titre: `Et ${taZone(douleur.zone)} ?`, choix: ['Plus rien', 'Une gêne', 'Encore mal'] }, ...QUESTIONS.filter((x) => x.cle !== 'douleur')]
    : QUESTIONS;
  const q = questions[i];
  // On connaît déjà l'endroit : on ne redemande que si c'est ailleurs.
  const zoneConnue = douleur?.zone;

  const repondre = (valeur: number) => {
    const suite = { ...r, [q.cle]: valeur };
    setR(suite);
    if (q.cle === 'douleur') {
      setZone(valeur > 0 ? zoneConnue : undefined);
      if (valeur > 0 && !zoneConnue) return setZoneDemandee(true);
    }
    if (i + 1 < questions.length) return setI(i + 1);
    validerCheckIn({ ...(suite as unknown as Reponses), zoneDouleur: (suite.douleur ?? 0) > 0 ? zone : undefined });
  };
  const choisirZone = (z?: string) => { setZone(z); setZoneDemandee(false); setI(i + 1); };
  const ailleurs = () => { setR({ ...r, douleur: 2 }); setZoneDemandee(true); };
  const retour = () => (zoneDemandee ? setZoneDemandee(false) : setI(i - 1));

  return (
    <View style={{ gap: 14 }}>
      <Bandeau gauche="Check-in du matin" droite={`${i + 1} sur ${questions.length}`} />
      <Barre ratio={(i + 1) / questions.length} hauteur={8} />
      {deRetour && i === 0 && !zoneDemandee ? <Texte>Content de te revoir ! {pluriel(deRetour, 'jour')} sans se voir, ça arrive. Rien n'est perdu, on reprend doucement.</Texte> : null}
      <Titre taille={30}>{zoneDemandee ? 'Où ça ?' : q.titre}</Titre>
      {zoneDemandee ? (
        <Puces>
          {ZONES.map((z) => <Puce key={z} libelle={z} actif={zone === z} onPress={() => choisirZone(z)} />)}
          <Puce libelle="Ailleurs" onPress={() => choisirZone()} />
        </Puces>
      ) : (
        <View style={q.choix.length > 3 ? s.grille : s.rang}>
          {q.choix.map((libelle, n) => (
            <View key={libelle} style={q.choix.length > 3 ? s.moitie : { flex: 1 }}>
              <Puce haute libelle={libelle} actif={r[q.cle] === n} onPress={() => repondre(n)} />
            </View>
          ))}
        </View>
      )}
      {q.cle === 'douleur' && zoneConnue && !zoneDemandee ? <Lien titre="J'ai mal ailleurs" onPress={ailleurs} /> : null}
      {i > 0 || zoneDemandee ? <Lien titre="Revenir" onPress={retour} /> : <Discret style={{ textAlign: 'center' }}>Quatre réponses, et ta séance s'adapte à ta forme.</Discret>}
    </View>
  );
}

const s = StyleSheet.create({
  rang: { flexDirection: 'row', gap: 8 },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moitie: { flexGrow: 1, flexBasis: '45%' },
});
