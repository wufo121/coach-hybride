import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Barre, Bloc, Bouton, Compteur, Discret, Ecran, Lien, Puce, Texte, Titre } from '@/components/ui';
import { Confettis } from '@/components/ui/Confettis';
import { Embleme } from '@/components/ui/Embleme';
import { Avatar } from '@/components/ui/avatar/Avatar';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { depart } from '@/features/carte/depart';
import { FormulaireObjectif } from '@/features/objectifs/FormulaireObjectif';
import { EnvoyerMontre } from '@/features/montre/EnvoyerMontre';
import { avantRavito, decorA, decrireDecor, estAtteint, ravitosAtteints, recompensesGagnees, seancesPourAtteindre, pluriel, ajusterExercices, ajusterSeance, estGuidee, exercicesPour, pointsEffort, type Exercice, type Seance, type SerieFaite } from '@/core';
import { useApp } from '@/state/store';

import { DecorCourse, DecorForce, DecorPodium, VOILE } from './Decors';

const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, Math.round(s)) % 60).padStart(2, '0')}`;
const kg = (n: number) => String(n).replace('.', ',');
const DIFFICULTES = ['', 'Très facile', 'Facile', 'Facile', 'Modéré', 'Modéré', 'Soutenu', 'Dur', 'Très dur', 'Très dur', 'Maximal'];

/** Affiche la bonne séance selon son type, puis l'écran de fin. */
export function SeanceEnCours() {
  const { etat, avancee, taille, abandonnerSeance } = useApp();
  const [series, setSeries] = useState<SerieFaite[] | null>(null);
  const [debut] = useState(() => Date.now());
  if (!etat.seanceEnCours || !etat.profil) return null;
  // Version courte ou reprise : durée et séries allégées.
  const seance = ajusterSeance(taille(etat.seanceEnCours), etat.format);

  if (series) return <Fin seance={seance} series={series} minutesEcoulees={Math.round((Date.now() - debut) / 60000)} />;
  if (estGuidee(seance.id)) return <Force seance={seance} exercices={ajusterExercices(exercicesPour(seance.id, etat.profil, avancee), etat.format)} onFin={setSeries} onQuitter={abandonnerSeance} />;
  return <Course seance={seance} onFin={() => setSeries([])} onQuitter={abandonnerSeance} />;
}

/** Séance de force guidée : une série à la fois, chrono de repos entre deux. */
function Force({ seance, exercices, onFin, onQuitter }: { seance: Seance; exercices: Exercice[]; onFin: (s: SerieFaite[]) => void; onQuitter: () => void }) {
  const [ei, setEi] = useState(0);
  const [si, setSi] = useState(0);
  const [charge, setCharge] = useState(exercices[0].chargeKg);
  const [reps, setReps] = useState(exercices[0].reps);
  const [repos, setRepos] = useState<{ reste: number; total: number } | null>(null);
  const [journal, setJournal] = useState<SerieFaite[]>([]);
  const ex = exercices[ei];

  // Le chrono de repos : une seconde de moins toutes les secondes, puis il s'efface.
  useEffect(() => {
    if (!repos) return;
    const id = setInterval(() => setRepos((r) => (r && r.reste > 1 ? { ...r, reste: r.reste - 1 } : null)), 1000);
    return () => clearInterval(id);
  }, [repos !== null]);

  const serieFaite = () => {
    const cle = ex.nom === 'Squat barre' ? 'squat' as const : ex.nom === 'Développé couché' ? 'couche' as const : undefined;
    const suite = [...journal, { exercice: ex.nom, reps, chargeKg: charge, cle, prevu: { reps: ex.reps, chargeKg: ex.chargeKg, reserve: ex.reserve ?? 0 } }];
    setJournal(suite);
    if (si + 1 < ex.series) {
      setSi(si + 1);
      setRepos({ reste: ex.reposSec, total: ex.reposSec });
    } else if (ei + 1 < exercices.length) {
      const prochain = exercices[ei + 1];
      setEi(ei + 1);
      setSi(0);
      setCharge(prochain.chargeKg);
      setReps(prochain.reps);
      setRepos({ reste: ex.reposSec, total: ex.reposSec });
    } else onFin(suite);
  };

  const restantes = ex.series - si;
  return (
    <Scene titre={`${seance.nom}, exercice ${ei + 1} sur ${exercices.length}`} onQuitter={onQuitter} decor={<DecorForce key={ei} series={ex.series} serie={si} repos={!!repos} />}>
      <View style={{ gap: 4 }}>
        <Titre taille={32}>{ex.nom}</Titre>
        <Discret>{repos ? (si === 0 ? 'Exercice suivant, après le repos' : `Série ${si + 1} après le repos`) : restantes === 1 ? 'Dernière série !' : `Série ${si + 1} sur ${ex.series}, chaque série charge la barre`}</Discret>
      </View>
      {repos ? (
        <>
          <Text style={s.chrono}>{mmss(repos.reste)}</Text>
          <Barre ratio={repos.reste / repos.total} hauteur={14} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Puce etire libelle="−15 s" onPress={() => setRepos({ ...repos, reste: Math.max(1, repos.reste - 15) })} />
            <Puce etire libelle="+15 s" onPress={() => setRepos({ reste: repos.reste + 15, total: Math.max(repos.total, repos.reste + 15) })} />
          </View>
          <Bouton titre="Je suis prêt" onPress={() => setRepos(null)} />
        </>
      ) : (
        <>
          {ex.chargeKg > 0 || charge > 0 ? <Reglage libelle="charge" valeur={`${kg(charge)} kg`} onMoins={() => setCharge(Math.max(0, charge - 2.5))} onPlus={() => setCharge(charge + 2.5)} /> : null}
          <Reglage libelle={reps > 1 ? 'répétitions' : 'répétition'} valeur={String(reps)} onMoins={() => setReps(Math.max(1, reps - 1))} onPlus={() => setReps(reps + 1)} />
          {ex.aCaler ? <Discret>Première fois : règle la charge pour garder {ex.reserve} répétitions en réserve. La suite partira de là.</Discret>
            : ex.reserve ? <Discret>Arrête-toi quand tu pourrais encore en faire {ex.reserve}.</Discret> : null}
          <Bouton titre={`Série ${si + 1} faite`} onPress={serieFaite} />
        </>
      )}
      <Lien titre="Terminer la séance maintenant" onPress={() => onFin(journal)} />
    </Scene>
  );
}

/** L'écran de séance : une scène dessinée en haut, les commandes dans la feuille du bas. */
function Scene({ titre, decor, onQuitter, children }: { titre: string; decor: ReactNode; onQuitter: () => void; children: ReactNode }) {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  return (
    <View style={{ flex: 1, backgroundColor: C.papier }}>
      <View style={{ flex: 1, minHeight: 200, marginBottom: -28 }}>
        {decor}
        <View style={[s.entete, { top: top + 14 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Quitter sans enregistrer" onPress={onQuitter} style={({ pressed }) => [s.quitter, pressed && { opacity: 0.7 }]}><Text style={s.quitterTexte}>✕</Text></Pressable>
          <Text numberOfLines={2} style={[s.enteteTexte, VOILE]}>{titre}</Text>
        </View>
      </View>
      <View style={[s.feuille, { maxHeight: height * 0.68 }]}>
        <ScrollView bounces={false} contentContainerStyle={{ padding: 20, paddingTop: 22, paddingBottom: bottom + 10, gap: 14 }}>{children}</ScrollView>
      </View>
    </View>
  );
}

/** Un réglage à gros boutons, facile à toucher entre deux séries. */
function Reglage({ libelle, valeur, onMoins, onPlus }: { libelle: string; valeur: string; onMoins: () => void; onPlus: () => void }) {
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

/** Séance de course (ou atelier libre) : le brief, puis la saisie à la fin. La montre arrive en V2. */
function Course({ seance, onFin, onQuitter }: { seance: Seance; onFin: () => void; onQuitter: () => void }) {
  const { etat } = useApp();
  const [montre, setMontre] = useState(false);
  const chiffre = (valeur: string, libelle: string) => <View key={libelle} style={s.chiffre}><Text style={s.reglageValeur}>{valeur}</Text><Discret>{libelle}</Discret></View>;
  return (
    <>
      <Scene titre={seance.type === 'course' ? 'Séance de course' : 'Séance libre'} onQuitter={onQuitter} decor={<DecorCourse />}>
        <Titre taille={32}>{seance.nom}</Titre>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {chiffre(`${seance.dureeMin}`, 'minutes')}
          {seance.km ? chiffre(kg(seance.km), 'km environ') : null}
          {seance.zone ? chiffre(`Z${seance.zone}`, 'zone cardio') : null}
        </View>
        {seance.denivele ? <Texte>{seance.denivele} m de dénivelé.</Texte> : null}
        {etat.profil?.niveau?.kmSemaine === 0 && seance.type === 'course' ? <Texte>Tu débutes : alterne marche et course dès que tu es essoufflé.</Texte> : null}
        <Texte>Fais ta séance avec ou sans montre, puis reviens ici pour faire avancer ton avatar.</Texte>
        <Bouton titre="J'ai fini" onPress={onFin} />
        <Bouton titre="Vers ma montre" variante="contour" onPress={() => setMontre(true)} />
      </Scene>
      {montre ? <EnvoyerMontre id={seance.id} format={etat.format} fermer={() => setMontre(false)} /> : null}
    </>
  );
}

/** Fin de séance : durée, difficulté, puis les points gagnés. */
function Fin({ seance, series, minutesEcoulees }: { seance: Seance; series: SerieFaite[]; minutesEcoulees: number }) {
  const { terminerSeance, abandonnerSeance, majAvatar, etat, rang, effortsParSemaine } = useApp();
  const course = seance.type === 'course';
  const [duree, setDuree] = useState(minutesEcoulees >= 5 ? minutesEcoulees : seance.dureeMin);
  const [difficulte, setDifficulte] = useState(6);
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
    const titre = ville ? 'Étape atteinte !' : ravito ? 'Ravito atteint !' : resultat.recup ? 'Récup faite' : 'Bien joué !';
    const texte = ville ? `« ${ville.libelle} » reste sur ta route. La suite démarre d'ici, tu ne repars pas du début.`
      : nouveauDecor ? `Un nouveau décor s'ouvre devant toi : ${nouveauDecor.replace(/^L/, 'l')}.`
      : ravito ? 'La guirlande s\'allume. Prochain ravito dans 100 bornes.'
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

  return (
    <Ecran>
      <Discret>{seance.nom}</Discret>
      <Titre>C'était dur ?</Titre>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
        <Avatar taille={170} humeur={difficulte >= 7 ? 'effort' : difficulte <= 3 ? 'content' : 'calme'} />
        <View style={{ flex: 1 }}>
          <Titre taille={84}>{difficulte}</Titre>
          <Texte style={{ fontFamily: P.gras, fontSize: 18 }}>{DIFFICULTES[difficulte]}</Texte>
        </View>
      </View>
      {[[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]].map((rang) => (
        <View key={rang[0]} style={{ flexDirection: 'row', gap: 8 }}>
          {rang.map((n) => <Puce key={n} etire libelle={String(n)} actif={difficulte === n} onPress={() => setDifficulte(n)} />)}
        </View>
      ))}
      <View>
        <Compteur libelle="Durée" valeur={`${duree} min`} onMoins={() => setDuree(Math.max(5, duree - 5))} onPlus={() => setDuree(duree + 5)} />
        {course ? <Compteur libelle="Distance" valeur={`${kg(km)} km`} onMoins={() => setKm(Math.max(0, km - 0.5))} onPlus={() => setKm(km + 0.5)} /> : null}
        {course && seance.denivele ? <Compteur libelle="Dénivelé" valeur={`${denivele} m`} onMoins={() => setDenivele(Math.max(0, denivele - 50))} onPlus={() => setDenivele(denivele + 50)} /> : null}
      </View>
      <Discret>{pointsEffort(duree, difficulte)} points d'effort = {duree} min × difficulté {difficulte}</Discret>
      <Bouton titre="Enregistrer" onPress={() => setResultat(terminerSeance(seance, { dureeMin: duree, difficulte, km: course ? km : undefined, denivele: course ? denivele : undefined, series }))} />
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
  entete: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  enteteTexte: { flexShrink: 1, color: C.nuit, fontFamily: P.gras, fontSize: 15 },
  quitter: { width: 48, height: 48, borderRadius: 18, backgroundColor: C.blanc, alignItems: 'center', justifyContent: 'center' },
  quitterTexte: { color: C.nuit, fontFamily: P.gras, fontSize: 18 },
  feuille: { backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  chrono: { color: C.nuit, fontSize: 112, lineHeight: 104, fontFamily: P.noir, fontVariant: ['tabular-nums'], textAlign: 'center' },
  reglage: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.craie, borderRadius: 20, padding: 8 },
  reglageBouton: { width: 60, height: 60, borderRadius: 16, backgroundColor: C.papier, alignItems: 'center', justifyContent: 'center' },
  reglageSigne: { color: C.nuit, fontSize: 28, lineHeight: 34, fontFamily: P.demi },
  reglageValeur: { color: C.nuit, fontSize: 38, lineHeight: 38, fontFamily: P.noir },
  chiffre: { flex: 1, backgroundColor: C.craie, borderRadius: 18, paddingVertical: 12, alignItems: 'center' },
  points: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pointsTexte: { color: C.accent, fontFamily: P.noir, fontSize: 80, lineHeight: 76, minWidth: 118, fontVariant: ['tabular-nums'] },
});
