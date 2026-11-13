import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { Barre, Bloc, Bouton, Compteur, Discret, Ecran, Ligne, Puce, Texte, Titre } from '@/components/ui';
import { Embleme } from '@/components/ui/Embleme';
import { KiloDit } from '@/components/ui/Kilo';
import { C } from '@/constants/couleurs';
import { kilo } from '@/features/carte/kilo';
import { EnvoyerMontre } from '@/features/montre/EnvoyerMontre';
import { ajusterExercices, ajusterSeance, estGuidee, exercicesPour, pointsEffort, SEANCES, type Exercice, type Seance } from '@/core';
import { useApp, type SerieFaite } from '@/state/store';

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

  return (
    <Ecran>
      <Ligne style={{ borderBottomWidth: 0 }}>
        <Discret>{seance.nom}</Discret>
        <Discret>Exercice {ei + 1}/{exercices.length}</Discret>
      </Ligne>
      <Titre taille={38}>{ex.nom}</Titre>
      <Discret>{ex.series} × {ex.reps}{ex.chargeKg ? ` · ${kg(ex.chargeKg)} kg` : ''}</Discret>

      {repos ? (
        <Bloc style={{ alignItems: 'center', gap: 12, paddingVertical: 26 }}>
          <Discret>REPOS · série {si + 1} ensuite</Discret>
          <Text style={{ color: C.ivoire, fontSize: 96, fontWeight: '900', fontVariant: ['tabular-nums'] }}>{mmss(repos.reste)}</Text>
          <View style={{ alignSelf: 'stretch' }}><Barre ratio={repos.reste / repos.total} hauteur={12} /></View>
          <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>
            <Puce etire libelle="−15 s" onPress={() => setRepos({ ...repos, reste: Math.max(1, repos.reste - 15) })} />
            <Puce etire libelle="+15 s" onPress={() => setRepos({ reste: repos.reste + 15, total: Math.max(repos.total, repos.reste + 15) })} />
            <Puce etire libelle="Passer" onPress={() => setRepos(null)} />
          </View>
        </Bloc>
      ) : (
        <>
          <Bloc>
            <Compteur libelle="Charge" valeur={`${kg(charge)} kg`} onMoins={() => setCharge(Math.max(0, charge - 2.5))} onPlus={() => setCharge(charge + 2.5)} />
            <Compteur libelle="Répétitions" valeur={String(reps)} onMoins={() => setReps(Math.max(1, reps - 1))} onPlus={() => setReps(reps + 1)} />
          </Bloc>
          <Bouton titre={`Série ${si + 1} faite`} variante="clair" onPress={serieFaite} />
        </>
      )}

      <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center' }}>
        {Array.from({ length: ex.series }, (_, i) => (
          <View key={i} style={{ width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: i < si ? C.ivoire : 'transparent', borderWidth: i < si ? 0 : i === si ? 4 : 2, borderColor: i === si ? C.accent : C.encre3 }}>
            <Text style={{ color: i < si ? C.encre : C.ivoire, fontWeight: '900', fontSize: 18 }}>{i + 1}</Text>
          </View>
        ))}
      </View>
      <Barre ratio={ei / exercices.length} hauteur={6} />
      <Bouton titre="Terminer la séance" variante="contour" onPress={() => onFin(journal)} />
      <Bouton titre="Quitter sans enregistrer" variante="contour" onPress={onQuitter} />
    </Ecran>
  );
}

/** Séance de course (ou atelier libre) : le brief, puis la saisie à la fin. La montre arrive en V2. */
function Course({ seance, onFin, onQuitter }: { seance: Seance; onFin: () => void; onQuitter: () => void }) {
  const { etat } = useApp();
  const [montre, setMontre] = useState(false);
  return (
    <View style={{ flex: 1 }}>
    <Ecran>
      <Discret>{seance.type === 'course' ? 'Séance de course' : 'Séance libre'}</Discret>
      <Titre taille={40}>{seance.nom}</Titre>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Bloc style={{ flex: 1 }}><Discret>Durée</Discret><Titre taille={30}>{seance.dureeMin} min</Titre></Bloc>
        {seance.zone ? <Bloc style={{ flex: 1 }}><Discret>Zone cardiaque</Discret><Titre taille={30}>Z{seance.zone}</Titre></Bloc> : null}
      </View>
      {seance.km ? <Texte>Environ {kg(seance.km)} km{seance.denivele ? `, ${seance.denivele} m de dénivelé` : ''}.</Texte> : null}
      <KiloDit texte="Fais ta séance avec ta montre ou sans. Reviens ici pour l'enregistrer." />
      <Bouton titre="⌚ Envoyer sur ma montre" variante="contour" onPress={() => setMontre(true)} />
      <Bouton titre="J'ai fini" variante="clair" onPress={onFin} />
      <Bouton titre="Quitter sans enregistrer" variante="contour" onPress={onQuitter} />
    </Ecran>
    {montre ? <EnvoyerMontre id={seance.id} format={etat.format} fermer={() => setMontre(false)} /> : null}
    </View>
  );
}

/** Fin de séance : durée, difficulté, puis les points gagnés. */
function Fin({ seance, series, minutesEcoulees }: { seance: Seance; series: SerieFaite[]; minutesEcoulees: number }) {
  const { terminerSeance, abandonnerSeance, etat, rang } = useApp();
  const course = seance.type === 'course';
  const [duree, setDuree] = useState(minutesEcoulees >= 5 ? minutesEcoulees : seance.dureeMin);
  const [difficulte, setDifficulte] = useState(6);
  const [km, setKm] = useState(seance.km ? Math.round(seance.km * 2) / 2 : 0);
  const [denivele, setDenivele] = useState(seance.denivele ?? 0);
  const [resultat, setResultat] = useState<ReturnType<typeof terminerSeance> | null>(null);
  const [caseAvant] = useState(etat.caseActuelle);

  if (resultat) {
    return (
      <Ecran fond={C.accent}>
        <KiloDit texte={resultat.record ? 'Record battu ! Tu viens de me soulever facilement.' : `Bien joué ${etat.profil?.prenom ?? ''}. Une séance de plus dans les jambes.`} />
        <Titre taille={40} style={{ color: C.blanc }}>Séance{'\n'}enregistrée</Titre>
        <Titre taille={96} style={{ color: C.blanc }}>+{resultat.points}</Titre>
        <Texte style={{ fontWeight: '700' }}>points d'effort · ils te font monter de rang</Texte>
        {resultat.nouveauRang ? (
          <Bloc fond={C.blanc} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Embleme palier={rang.palier} division={rang.division} taille={56} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.encre, fontWeight: '700', fontSize: 14 }}>Nouveau rang !</Text>
              <Text style={{ color: C.encre, fontWeight: '900', fontSize: 24 }}>{resultat.nouveauRang}</Text>
            </View>
          </Bloc>
        ) : null}
        {resultat.record ? <Bloc fond={C.blanc}><Text style={{ color: C.encre, fontWeight: '800', fontSize: 17 }}>Nouveau record · {resultat.record} (max estimé)</Text></Bloc> : null}
        {resultat.recup ? (
          <Texte style={{ fontWeight: '700', fontSize: 17 }}>Récup faite : ta journée est validée. Ta case t'attend sur la carte.</Texte>
        ) : resultat.caseFinie ? (
          <Texte style={{ fontWeight: '700', fontSize: 17 }}>Case {caseAvant + 1} terminée : tu avances à la case {caseAvant + 2}.</Texte>
        ) : (
          <Bloc fond={C.blanc}>
            <Text style={{ color: C.encre, fontWeight: '800', fontSize: 17 }}>Case {caseAvant + 1} : 1 effort sur 2</Text>
            <Text style={{ color: C.encre, fontWeight: '600', fontSize: 15 }}>Encore « {resultat.reste?.nom} » pour finir la case, maintenant ou plus tard.</Text>
          </Bloc>
        )}
        <Bouton titre="Suivant" variante="clair" onPress={() => {
          // Retour sur la carte : Kilo part de l'ancienne case et saute sur la nouvelle.
          kilo.caseVue = caseAvant;
          abandonnerSeance();
          router.navigate('/carte');
        }} />
      </Ecran>
    );
  }

  return (
    <Ecran>
      <Discret>{seance.nom}</Discret>
      <Titre>C'était dur ?</Titre>
      <Titre taille={110} style={{ textAlign: 'center', color: C.ivoire }}>{difficulte}</Titre>
      <Texte style={{ textAlign: 'center', fontWeight: '700', fontSize: 18 }}>{DIFFICULTES[difficulte]}</Texte>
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
      <Bouton titre="Enregistrer" variante="clair" onPress={() => setResultat(terminerSeance(seance, { dureeMin: duree, difficulte, km: course ? km : undefined, denivele: course ? denivele : undefined, series }))} />
    </Ecran>
  );
}
