import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Bloc, Bouton, Compteur, Discret, Ecran, Puce, Puces, Texte, Titre } from '@/components/ui';
import { Confettis } from '@/components/ui/Confettis';
import { Embleme } from '@/components/ui/Embleme';
import { Avatar } from '@/components/ui/avatar/Avatar';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { depart } from '@/features/carte/depart';
import { FormulaireObjectif } from '@/features/objectifs/FormulaireObjectif';
import { avantRavito, decorA, decrireDecor, estAtteint, ravitosAtteints, recompensesGagnees, seancesPourAtteindre, pluriel, type Seance } from '@/core';
import { useApp, type SerieFaite } from '@/state/store';

import { DecorCourse, DecorPodium } from './Decors';
import { Scene } from './Scene';

const kg = (n: number) => String(n).replace('.', ',');
const DIFFICULTES = ['', 'Très facile', 'Facile', 'Facile', 'Modéré', 'Modéré', 'Soutenu', 'Dur', 'Très dur', 'Très dur', 'Maximal'];
/** En dessous, le chrono ne dit rien : la séance a été faite sans l'app, ou juste parcourue. */
const DUREE_CREDIBLE = 5 * 60;

/** Cran de 5 minutes, mais on peut descendre jusqu'à 1. */
const plus = (d: number) => Math.floor(d / 5) * 5 + 5;
const moins = (d: number) => Math.max(1, Math.ceil(d / 5) * 5 - 5);

/**
 * Fin de séance : difficulté et durée, puis les points gagnés. Rien n'est répondu à la place de la personne :
 * la difficulté n'a pas de valeur de départ, et la durée est celle du chrono. S'il n'a pas assez tourné, on la demande.
 */
export function Fin({ seance, series, secondes }: { seance: Seance; series: SerieFaite[]; secondes: number }) {
  const { terminerSeance, abandonnerSeance, majAvatar, etat, rang, effortsParSemaine } = useApp();
  const course = seance.type === 'course';
  const [duree, setDuree] = useState<number | null>(secondes >= DUREE_CREDIBLE ? Math.round(secondes / 60) : null);
  const [difficulte, setDifficulte] = useState<number | null>(null);
  const [km, setKm] = useState(seance.km ? Math.round(seance.km * 2) / 2 : 0);
  const [denivele, setDenivele] = useState(seance.denivele ?? 0);
  const [resultat, setResultat] = useState<ReturnType<typeof terminerSeance> | null>(null);
  const [avant] = useState(etat.bornes);
  const [choisir, setChoisir] = useState(false);
  const [portee, setPortee] = useState(false);

  /** Retour sur la route : l'avatar part de là où il était et court jusqu'à sa nouvelle place. */
  const retour = () => {
    depart.borneVue = avant;
    abandonnerSeance();
    router.navigate('/');
  };

  if (resultat) {
    const arrivee = resultat.bornes;
    const gain = Math.round(arrivee) - Math.round(avant);
    const ravito = ravitosAtteints(arrivee) > ravitosAtteints(avant);
    const ville = etat.objectifs.find((o) => estAtteint(o, arrivee) && !estAtteint(o, avant));
    const piece = recompensesGagnees(ravitosAtteints(avant), ravitosAtteints(arrivee))[0];
    const nouveauDecor = decorA(arrivee) > decorA(avant) ? decrireDecor(decorA(arrivee)).nom : null;
    const respect = resultat.intensite === 'juste' ? 'Intensité respectée : tous les points sont pour toi.'
      : resultat.intensite === 'trop-dur' ? `Plus dur que prévu (visé : ${resultat.visee[0]} à ${resultat.visee[1]} sur 10), donc moins de points. ${resultat.visee[1] <= 4 ? 'Ralentis la prochaine fois : une séance facile doit le rester.' : 'Allège un peu la prochaine fois.'}`
      : `Plus facile que prévu (visé : ${resultat.visee[0]} à ${resultat.visee[1]} sur 10). Tu peux en mettre un peu plus la prochaine fois.`;
    const titre = ville ? 'Étape atteinte !' : ravito ? 'Ravito atteint !' : resultat.recup ? 'Récup faite' : resultat.intensite === 'trop-dur' ? 'Séance faite' : 'Bien joué !';
    const texte = ville ? `« ${ville.libelle} » reste sur ta route. La suite démarre d'ici, tu ne repars pas du début.`
      : nouveauDecor ? `Un nouveau décor s'ouvre devant toi : ${nouveauDecor.replace(/^L/, 'l')}.`
      : ravito ? 'La guirlande s\'allume. Prochain ravito dans ' + pluriel(seancesPourAtteindre(avantRavito(arrivee), effortsParSemaine), 'séance') + '.'
      : resultat.recup ? 'Ta journée est validée. La séance prévue t\'attend.'
      : resultat.reste ? `Il reste « ${resultat.reste.nom} », maintenant ou plus tard.`
      : `Prochain ravito dans ${pluriel(seancesPourAtteindre(avantRavito(arrivee), effortsParSemaine), 'séance')}.`;
    return (
      <View style={{ flex: 1 }}>
        <Scene
          titre={seance.nom} onQuitter={retour}
          decor={ville ? <DecorCourse arrivee={{ ville: ville.libelle }} /> : ravito ? <DecorCourse arrivee={{}} /> : <DecorPodium />}>
          <View style={{ gap: 4 }}>
            <Titre taille={36}>{titre}</Titre>
            <Texte>{texte}</Texte>
          </View>
          <View style={s.points}>
            <Text style={[s.pointsTexte, { color: C.accent }]}>+{gain}</Text>
            <Texte style={{ flex: 1 }}>{gain > 1 ? 'bornes' : 'borne'} sur la route, te voilà à la borne {Math.round(arrivee)}</Texte>
          </View>
          <View style={s.points}>
            <PointsQuiMontent total={resultat.points} />
            <Texte style={{ flex: 1 }}>points d'effort, qui te font monter de rang</Texte>
          </View>
          <Texte>{respect}</Texte>
          {piece ? (
            <Bloc style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar taille={104} humeur="content" avatar={{ ...etat.avatar, [piece.partie]: piece.choix }} />
              <View style={{ flex: 1, gap: 8 }}>
                <View><Discret>Nouvelle pièce pour ton avatar</Discret><Titre taille={26}>{piece.nom}</Titre></View>
                <Puce libelle={portee ? 'Portée ✓' : 'La porter'} actif={portee} fond={C.papier} onPress={() => { setPortee(true); majAvatar({ ...etat.avatar, [piece.partie]: piece.choix }); }} />
              </View>
            </Bloc>
          ) : null}
          {resultat.nouveauRang ? (
            <Bloc style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Embleme palier={rang.palier} taille={76} />
              <View style={{ flex: 1 }}><Discret>Nouveau rang</Discret><Titre taille={24}>{resultat.nouveauRang}</Titre></View>
            </Bloc>
          ) : null}
          {resultat.record ? <Bloc><Discret>Nouveau record, max estimé</Discret><Titre taille={22}>{resultat.record}</Titre></Bloc> : null}
          {ville ? <Bouton titre="Choisir ma prochaine étape" variante="contour" onPress={() => setChoisir(true)} /> : null}
          <Bouton titre="Avancer sur la route" onPress={retour} />
        </Scene>
        {resultat.recup ? null : <Confettis />}
        {choisir ? <FormulaireObjectif fermer={() => setChoisir(false)} /> : null}
      </View>
    );
  }

  const pret = difficulte !== null && duree !== null;
  const propositions = [...new Set([5, Math.round(seance.dureeMin / 10) * 5, seance.dureeMin])].sort((a, b) => a - b);
  return (
    <Ecran>
      <Discret>{seance.nom}</Discret>
      <Titre>À quel point c'était dur ?</Titre>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
        <Avatar taille={170} humeur={difficulte === null ? 'calme' : difficulte >= 7 ? 'effort' : difficulte <= 3 ? 'content' : 'calme'} />
        <View style={{ flex: 1 }}>
          <Titre taille={84}>{difficulte ?? '?'}</Titre>
          <Texte style={{ fontFamily: P.gras, fontSize: 18 }}>{difficulte === null ? 'Touche un chiffre, de 1 (très facile) à 10 (maximal)' : DIFFICULTES[difficulte]}</Texte>
        </View>
      </View>
      {[[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]].map((rang) => (
        <View key={rang[0]} style={{ flexDirection: 'row', gap: 8 }}>
          {rang.map((n) => <Puce key={n} etire libelle={String(n)} actif={difficulte === n} onPress={() => setDifficulte(n)} />)}
        </View>
      ))}
      <View>
        {duree === null ? (
          <View style={{ gap: 10, paddingVertical: 12 }}>
            <Texte style={{ fontFamily: P.gras }}>Combien de temps, en vrai ?</Texte>
            <Discret>Le chrono n'a presque pas tourné : dis-nous ce que tu as fait.</Discret>
            <Puces>
              {propositions.map((d) => <Puce key={d} libelle={d === seance.dureeMin ? `Comme prévu, ${d} min` : `${d} min`} onPress={() => setDuree(d)} />)}
            </Puces>
          </View>
        ) : <Compteur libelle="Durée" valeur={`${duree} min`} onMoins={() => setDuree(moins(duree))} onPlus={() => setDuree(plus(duree))} />}
        {course ? <Compteur libelle="Distance" valeur={`${kg(km)} km`} onMoins={() => setKm(Math.max(0, km - 0.5))} onPlus={() => setKm(km + 0.5)} /> : null}
        {course && seance.denivele ? <Compteur libelle="Dénivelé" valeur={`${denivele} m`} onMoins={() => setDenivele(Math.max(0, denivele - 50))} onPlus={() => setDenivele(denivele + 50)} /> : null}
      </View>
      {pret ? null : <Discret style={{ textAlign: 'center' }}>{difficulte === null ? 'Choisis la difficulté' : 'Choisis la durée'} pour enregistrer.</Discret>}
      <Bouton titre="Enregistrer" inactif={!pret} onPress={() => pret && setResultat(terminerSeance(seance, { dureeMin: duree, difficulte, km: course ? km : undefined, denivele: course ? denivele : undefined, series }))} />
    </Ecran>
  );
}

/** « +270 » qui se remplit en une seconde. */
function PointsQuiMontent({ total }: { total: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const debut = Date.now();
    const id = setInterval(() => {
      const t = Math.min(1, (Date.now() - debut) / 900);
      setN(Math.round(total * (1 - (1 - t) ** 3)));
      if (t === 1) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [total]);
  return <Text accessibilityLabel={`${total} points`} style={s.pointsTexte}>+{n}</Text>;
}

const s = StyleSheet.create({
  points: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pointsTexte: { color: C.accent, fontFamily: P.noir, fontSize: 80, lineHeight: 76, minWidth: 118, fontVariant: ['tabular-nums'] },
});
