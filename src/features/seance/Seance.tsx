import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Bouton, Discret, Lien, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { EnvoyerMontre } from '@/features/montre/EnvoyerMontre';
import { ajusterExercices, ajusterSeance, estGuidee, exercicesPour, SEANCES, seanceHyrox, texteSerie, type Exercice, type Seance } from '@/core';
import { useApp, type SerieFaite } from '@/state/store';

import { ExerciceAuTemps, Reglage, Repos } from './Commandes';
import { DecorCourse, DecorForce, DecorGeste } from './Decors';
import { Fin } from './Fin';
import { Hyrox } from './Hyrox';
import { Scene } from './Scene';
import { useMaintenant } from './temps';

const kg = (n: number) => String(n).replace('.', ',');

/** Affiche la bonne séance selon son type, puis l'écran de fin. */
export function SeanceEnCours() {
  const { etat, abandonnerSeance } = useApp();
  const [fin, setFin] = useState<{ series: SerieFaite[]; secondes: number } | null>(null);
  const [debut] = useState(() => Date.now());
  if (!etat.seanceEnCours || !etat.profil) return null;
  // Version courte ou reprise : durée et séries allégées.
  const seance = ajusterSeance(SEANCES[etat.seanceEnCours], etat.format);
  const finir = (series: SerieFaite[]) => setFin({ series, secondes: (Date.now() - debut) / 1000 });

  if (fin) return <Fin seance={seance} series={fin.series} secondes={fin.secondes} />;
  if (seance.id === 'hyrox') return <Hyrox seance={seance} pas={seanceHyrox(etat.profil, etat.format)} format={etat.format} onFin={finir} onQuitter={abandonnerSeance} />;
  if (estGuidee(seance.id)) return <Force seance={seance} exercices={ajusterExercices(exercicesPour(seance.id, etat.profil), etat.format)} onFin={finir} onQuitter={abandonnerSeance} />;
  return <Course seance={seance} onFin={() => finir([])} onQuitter={abandonnerSeance} />;
}

/** Séance guidée : une série à la fois, au nombre de répétitions ou au temps, et le repos entre deux. */
function Force({ seance, exercices, onFin, onQuitter }: { seance: Seance; exercices: Exercice[]; onFin: (s: SerieFaite[]) => void; onQuitter: () => void }) {
  const [ei, setEi] = useState(0);
  const [si, setSi] = useState(0);
  const [charge, setCharge] = useState(exercices[0].chargeKg);
  const [reps, setReps] = useState(exercices[0].reps);
  const [repos, setRepos] = useState<number | null>(null);
  const [journal, setJournal] = useState<SerieFaite[]>([]);
  const ex = exercices[ei];

  const serieFaite = (tenues?: number) => {
    const cle = ex.nom === 'Squat barre' ? 'squat' as const : ex.nom === 'Développé couché' ? 'couche' as const : undefined;
    const suite = [...journal, { exercice: ex.nom, reps: ex.dureeSec ? 1 : reps, chargeKg: charge, dureeSec: tenues, cle }];
    setJournal(suite);
    if (si + 1 < ex.series) {
      setSi(si + 1);
      setRepos(ex.reposSec);
    } else if (ei + 1 < exercices.length) {
      const prochain = exercices[ei + 1];
      setEi(ei + 1);
      setSi(0);
      setCharge(prochain.chargeKg);
      setReps(prochain.reps);
      setRepos(ex.reposSec);
    } else onFin(suite);
  };

  const enRepos = repos !== null;
  const serie = ex.series === 1 ? 'Une seule série' : si + 1 === ex.series ? 'Dernière série' : `Série ${si + 1} sur ${ex.series}`;
  const detail = enRepos ? (si === 0 ? `Exercice suivant : ${texteSerie(ex)}` : `Série ${si + 1} sur ${ex.series} après le repos`)
    : `${serie}, ${texteSerie(ex)}`;
  return (
    <Scene
      titre={`${seance.nom}, exercice ${ei + 1} sur ${exercices.length}`} onQuitter={onQuitter}
      confirmer={journal.length > 0} onEnregistrer={() => onFin(journal)}
      decor={ex.geste === 'squat' ? <DecorForce key={ei} series={ex.series} serie={si} repos={enRepos} /> : <DecorGeste key={ei} geste={ex.geste} repos={enRepos} libre={!ex.chargeKg} />}>
      <View style={{ gap: 4 }}>
        <Titre taille={32}>{ex.nom}</Titre>
        <Discret>{detail}</Discret>
        <Texte>{ex.consigne}</Texte>
      </View>
      {enRepos ? <Repos key={`${ei}-${si}`} secondes={repos} onFin={() => setRepos(null)} />
        : ex.dureeSec ? <ExerciceAuTemps key={`${ei}-${si}`} secondes={ex.dureeSec} parCote={ex.parCote} onFin={serieFaite} />
        : (
          <>
            {ex.chargeKg > 0 || charge > 0 ? <Reglage libelle="charge" valeur={`${kg(charge)} kg`} onMoins={() => setCharge(Math.max(0, charge - 2.5))} onPlus={() => setCharge(charge + 2.5)} /> : null}
            <Reglage libelle={reps > 1 ? 'répétitions' : 'répétition'} valeur={String(reps)} onMoins={() => setReps(Math.max(1, reps - 1))} onPlus={() => setReps(reps + 1)} />
            <Bouton titre={`Série ${si + 1} faite`} onPress={() => serieFaite()} />
          </>
        )}
      {journal.length ? <Lien titre="Terminer la séance maintenant" onPress={() => onFin(journal)} /> : null}
    </Scene>
  );
}

/** Séance de course : le brief, puis la saisie à la fin. */
function Course({ seance, onFin, onQuitter }: { seance: Seance; onFin: () => void; onQuitter: () => void }) {
  const { etat } = useApp();
  const [montre, setMontre] = useState(false);
  // Ouverte depuis plus d'une minute : on est sans doute en train de courir, la croix demande confirmation.
  const [debut] = useState(() => Date.now());
  const maintenant = useMaintenant(true);
  const chiffre = (valeur: string, libelle: string) => <View key={libelle} style={s.chiffre}><Text style={s.valeur}>{valeur}</Text><Discret>{libelle}</Discret></View>;
  return (
    <>
      <Scene titre="Séance de course" confirmer={Math.floor((maintenant - debut) / 60_000) >= 1} onQuitter={onQuitter} decor={<DecorCourse />}>
        <Titre taille={32}>{seance.nom}</Titre>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {chiffre(`${seance.dureeMin}`, 'minutes')}
          {seance.km ? chiffre(kg(seance.km), 'km environ') : null}
          {seance.zone ? chiffre(`Z${seance.zone}`, 'zone cardio') : null}
        </View>
        {seance.denivele ? <Texte>{seance.denivele} m de dénivelé.</Texte> : null}
        <Texte>Fais ta séance avec ou sans montre, puis reviens ici pour faire avancer ton avatar.</Texte>
        <Bouton titre="J'ai fini" onPress={onFin} />
        <Bouton titre="Vers ma montre" variante="contour" onPress={() => setMontre(true)} />
      </Scene>
      {montre ? <EnvoyerMontre id={seance.id} format={etat.format} fermer={() => setMontre(false)} /> : null}
    </>
  );
}

const s = StyleSheet.create({
  chiffre: { flex: 1, backgroundColor: C.craie, borderRadius: 18, paddingVertical: 12, alignItems: 'center' },
  valeur: { color: C.nuit, fontSize: 38, lineHeight: 38, fontFamily: P.noir },
});
