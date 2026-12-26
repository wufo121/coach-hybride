import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Barre, Bloc, Bouton, Compteur, Discret, Ecran, Lien, Puce, Texte, Titre } from '@/components/ui';
import { Confettis } from '@/components/ui/Confettis';
import { Embleme } from '@/components/ui/Embleme';
import { Kilo, KiloSaute } from '@/components/ui/Kilo';
import { Paysage } from '@/components/ui/Paysage';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { DessinRefuge } from '@/features/carte/Refuge';
import { kilo } from '@/features/carte/kilo';
import { EnvoyerMontre } from '@/features/montre/EnvoyerMontre';
import { etatRefuge, semaineDeLaCase, pluriel, ajusterExercices, ajusterSeance, estGuidee, exercicesPour, pointsEffort, SEANCES, type Exercice, type Seance } from '@/core';
import { useApp, type SerieFaite } from '@/state/store';

import { Marches } from './Marches';

const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, Math.round(s)) % 60).padStart(2, '0')}`;
const kg = (n: number) => String(n).replace('.', ',');
const DIFFICULTES = ['', 'Très facile', 'Facile', 'Facile', 'Modéré', 'Modéré', 'Soutenu', 'Dur', 'Très dur', 'Très dur', 'Maximal'];

/** Affiche la bonne séance selon son type, puis l'écran de fin. */
export function SeanceEnCours() {
  const { etat, abandonnerSeance } = useApp();
  const [series, setSeries] = useState<SerieFaite[] | null>(null);
  const [debut] = useState(() => Date.now());
  if (!etat.seanceEnCours || !etat.profil) return null;
  // Version courte ou reprise : durée et séries allégées.
  const seance = ajusterSeance(SEANCES[etat.seanceEnCours], etat.format);

  if (series) return <Fin seance={seance} series={series} minutesEcoulees={Math.round((Date.now() - debut) / 60000)} />;
  if (estGuidee(seance.id)) return <Force seance={seance} exercices={ajusterExercices(exercicesPour(seance.id, etat.profil), etat.format)} onFin={setSeries} onQuitter={abandonnerSeance} />;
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
    const suite = [...journal, { exercice: ex.nom, reps, chargeKg: charge, cle }];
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
    <Scene titre={`${seance.nom}, exercice ${ei + 1} sur ${exercices.length}`} onQuitter={onQuitter} decor={<Marches key={ei} series={ex.series} serie={si} repos={!!repos && si > 0} />}>
      <View style={{ gap: 4 }}>
        <Titre taille={32}>{ex.nom}</Titre>
        <Discret>{repos ? (si === 0 ? 'Exercice suivant, après le repos' : `Série ${si + 1} après le repos`) : restantes === 1 ? 'Dernière marche !' : `Série ${si + 1} sur ${ex.series}, encore ${pluriel(restantes, 'marche')}`}</Discret>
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
          <Text numberOfLines={2} style={s.enteteTexte}>{titre}</Text>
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

/** Kilo dans le paysage, pour les séances sans séries et la fin de séance. */
function DecorKilo({ enfant }: { enfant: (taille: number) => ReactNode }) {
  const [{ l, h }, setTaille] = useState({ l: 0, h: 0 });
  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e) => setTaille({ l: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {l ? <Paysage largeur={l} hauteur={h} sol={Math.max(54, h * 0.24)}><View style={s.poseKilo}>{enfant(Math.min(180, h * 0.5))}</View></Paysage> : null}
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
      <Scene titre={seance.type === 'course' ? 'Séance de course' : 'Séance libre'} onQuitter={onQuitter} decor={<DecorKilo enfant={(t) => <KiloSaute taille={t} humeur="calme" hauteur={8} />} />}>
        <Titre taille={32}>{seance.nom}</Titre>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {chiffre(`${seance.dureeMin}`, 'minutes')}
          {seance.km ? chiffre(kg(seance.km), 'km environ') : null}
          {seance.zone ? chiffre(`Z${seance.zone}`, 'zone cardio') : null}
        </View>
        {seance.denivele ? <Texte>{seance.denivele} m de dénivelé.</Texte> : null}
        <Texte>Fais ta séance avec ou sans montre, puis reviens ici pour faire avancer Kilo.</Texte>
        <Bouton titre="J'ai fini" onPress={onFin} />
        <Bouton titre="Vers ma montre" variante="contour" onPress={() => setMontre(true)} />
      </Scene>
      {montre ? <EnvoyerMontre id={seance.id} format={etat.format} fermer={() => setMontre(false)} /> : null}
    </>
  );
}

/** Fin de séance : durée, difficulté, puis les points gagnés. */
function Fin({ seance, series, minutesEcoulees }: { seance: Seance; series: SerieFaite[]; minutesEcoulees: number }) {
  const { terminerSeance, abandonnerSeance, etat, rang, casesParSemaine } = useApp();
  const course = seance.type === 'course';
  const [duree, setDuree] = useState(minutesEcoulees >= 5 ? minutesEcoulees : seance.dureeMin);
  const [difficulte, setDifficulte] = useState(6);
  const [km, setKm] = useState(seance.km ? Math.round(seance.km * 2) / 2 : 0);
  const [denivele, setDenivele] = useState(seance.denivele ?? 0);
  const [resultat, setResultat] = useState<ReturnType<typeof terminerSeance> | null>(null);
  const [caseAvant] = useState(etat.caseActuelle);

  /** Retour sur le sentier : Kilo part de l'ancienne case et saute sur la nouvelle. */
  const retour = () => {
    kilo.caseVue = caseAvant;
    abandonnerSeance();
    router.navigate('/');
  };

  if (resultat) {
    // La case finie était-elle la dernière de la semaine ? Alors Kilo arrive au refuge.
    const semaine = semaineDeLaCase(caseAvant, casesParSemaine);
    const refuge = resultat.caseFinie && semaineDeLaCase(caseAvant + 1, casesParSemaine) > semaine
      ? etatRefuge(semaine, casesParSemaine, caseAvant + 1, etat.casesSautees) : null;
    const titre = refuge ? 'Refuge atteint !' : resultat.recup ? 'Récup faite' : resultat.caseFinie ? `Case ${caseAvant + 1} finie !` : 'Un effort sur deux';
    const texte = refuge === 'allume' ? `Semaine ${semaine + 1} complète : la lanterne s'allume.`
      : refuge ? `Semaine ${semaine + 1} terminée. Une case a été sautée, alors la lanterne reste éteinte, mais tu es arrivé.`
      : resultat.recup ? "Ta journée est validée. Ta case t'attend sur le sentier."
      : resultat.caseFinie ? 'Kilo passe à la case suivante.'
      : `Encore « ${resultat.reste?.nom} » pour finir la case, maintenant ou plus tard.`;
    return (
      <View style={{ flex: 1 }}>
        <Scene
          titre={seance.nom} onQuitter={retour}
          decor={<DecorKilo enfant={(t) => (
            <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
              {refuge ? <DessinRefuge allume={refuge === 'allume'} taille={t * 0.9} /> : null}
              <KiloSaute taille={refuge ? t * 0.75 : t} />
            </View>
          )} />}>
          <View style={{ gap: 4 }}>
            <Titre taille={36}>{titre}</Titre>
            <Texte>{texte}</Texte>
          </View>
          <View style={s.points}>
            <PointsQuiMontent total={resultat.points} />
            <Texte style={{ flex: 1 }}>points d'effort, qui te font monter de rang</Texte>
          </View>
          {resultat.nouveauRang ? (
            <Bloc style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Embleme palier={rang.palier} division={rang.division} taille={56} />
              <View style={{ flex: 1 }}><Discret>Nouveau rang</Discret><Titre taille={24}>{resultat.nouveauRang}</Titre></View>
            </Bloc>
          ) : null}
          {resultat.record ? <Bloc><Discret>Nouveau record, max estimé</Discret><Titre taille={22}>{resultat.record}</Titre></Bloc> : null}
          <Bouton titre={resultat.caseFinie ? 'Voir Kilo avancer' : 'Retour au sentier'} onPress={retour} />
        </Scene>
        {resultat.recup ? null : <Confettis />}
      </View>
    );
  }

  return (
    <Ecran>
      <Discret>{seance.nom}</Discret>
      <Titre>C'était dur ?</Titre>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
        <Kilo taille={130} humeur={difficulte >= 7 ? 'effort' : difficulte <= 3 ? 'content' : 'calme'} />
        <View style={{ flex: 1 }}>
          <Titre taille={72}>{difficulte}</Titre>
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
  enteteTexte: { flex: 1, color: C.foret, fontFamily: P.gras, fontSize: 15 },
  quitter: { width: 48, height: 48, borderRadius: 18, backgroundColor: C.blanc, alignItems: 'center', justifyContent: 'center' },
  quitterTexte: { color: C.foret, fontFamily: P.gras, fontSize: 18 },
  feuille: { backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  chrono: { color: C.foret, fontSize: 76, lineHeight: 82, fontFamily: P.noir, fontVariant: ['tabular-nums'], textAlign: 'center' },
  reglage: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.mousse, borderRadius: 20, padding: 8 },
  reglageBouton: { width: 60, height: 60, borderRadius: 16, backgroundColor: C.papier, alignItems: 'center', justifyContent: 'center' },
  reglageSigne: { color: C.foret, fontSize: 28, lineHeight: 34, fontFamily: P.demi },
  reglageValeur: { color: C.foret, fontSize: 28, lineHeight: 33, fontFamily: P.noir },
  chiffre: { flex: 1, backgroundColor: C.mousse, borderRadius: 18, paddingVertical: 12, alignItems: 'center' },
  poseKilo: { position: 'absolute', left: 0, right: 0, bottom: 40, alignItems: 'center' },
  points: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pointsTexte: { color: C.accent, fontFamily: P.noir, fontSize: 52, lineHeight: 58, minWidth: 118, fontVariant: ['tabular-nums'] },
});
