import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bouton, Compteur, Discret, Ligne, Puce, Puces, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { bornerKm, COURSES_PROPOSEES, dureeLisible, estAtteint, libelleCourseVisee, placerObjectif, pluriel, type CourseVisee } from '@/core';
import { FEUILLE_CENTREE } from '@/constants/theme';
import { useApp } from '@/state/store';

type Type = 'course' | 'poids' | 'force';

/** La feuille des objectifs : choisir une ville-étape sur la route, ou en retirer une. */
export function FormulaireObjectif({ fermer }: { fermer: () => void }) {
  const { etat, ajouterObjectif, supprimerObjectif } = useApp();
  const profil = etat.profil!;
  const [type, setType] = useState<Type>('course');
  const [course, setCourse] = useState<CourseVisee>('10 km');
  const [minutes, setMinutes] = useState(50);
  const [km, setKm] = useState(40);
  const [poids, setPoids] = useState(profil.poidsCibleKg);
  const [exercice, setExercice] = useState('Squat');
  const [charge, setCharge] = useState(120);
  const [jours, setJours] = useState(28);
  const choisirCourse = (c: CourseVisee) => {
    const depart = COURSES_PROPOSEES[c];
    setCourse(c);
    if ('km' in depart) setKm(depart.km);
    else setMinutes(depart.minutes);
  };
  const libelle = type === 'course' ? libelleCourseVisee(course, minutes, km) : type === 'poids' ? `Peser ${poids} kg` : `${exercice} à ${String(charge).replace('.', ',')} kg`;
  const { top } = useSafeAreaInsets();
  const borne = placerObjectif(libelle, jours, etat.bornes).borneCible;

  return (
    <Modal transparent animationType="slide" onRequestClose={fermer}>
    <View style={s.fond}>
    <View style={[s.feuille, { marginTop: top + 50 }]}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }}>
        <View style={s.rang}><Titre taille={30}>Objectifs</Titre><Puce libelle="Fermer" onPress={fermer} /></View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {([['course', 'Course'], ['poids', 'Poids'], ['force', 'Force']] as const).map(([cle, nom]) => <Puce key={cle} etire libelle={nom} actif={type === cle} onPress={() => setType(cle)} />)}
        </View>
        {type === 'course' ? (
          <>
            <Puces>{(Object.keys(COURSES_PROPOSEES) as CourseVisee[]).map((c) => <Puce key={c} libelle={c} actif={course === c} onPress={() => choisirCourse(c)} />)}</Puces>
            {'km' in COURSES_PROPOSEES[course]
              ? <Compteur libelle="Distance" valeur={`${km} km`} onMoins={() => setKm(bornerKm(course, km - 5))} onPlus={() => setKm(bornerKm(course, km + 5))} />
              : <Compteur libelle="Temps visé" valeur={dureeLisible(minutes)} onMoins={() => setMinutes(Math.max(10, minutes - 1))} onPlus={() => setMinutes(minutes + 1)} />}
          </>
        ) : type === 'poids' ? (
          <Compteur libelle="Poids visé" valeur={`${poids} kg`} onMoins={() => setPoids(poids - 1)} onPlus={() => setPoids(poids + 1)} />
        ) : (
          <>
            <Puces>{['Squat', 'Développé couché', 'Soulevé de terre'].map((e) => <Puce key={e} libelle={e} actif={exercice === e} onPress={() => setExercice(e)} />)}</Puces>
            <Compteur libelle="Charge visée" valeur={`${String(charge).replace('.', ',')} kg`} onMoins={() => setCharge(Math.max(20, charge - 2.5))} onPlus={() => setCharge(charge + 2.5)} />
          </>
        )}
        <Compteur libelle="Dans" valeur={`${jours} jours`} onMoins={() => setJours(Math.max(7, jours - 7))} onPlus={() => setJours(jours + 7)} />
        <Text style={s.resume}>{libelle} · borne {borne}, à {pluriel(jours / 7, 'semaine')} de route</Text>
        <Bouton titre="Placer sur la route" onPress={() => { ajouterObjectif(libelle, type, jours); fermer(); }} />
        {etat.objectifs.map((o) => (
          <Ligne key={o.id}>
            <Texte style={{ flex: 1, fontFamily: P.demi }}>{o.libelle}</Texte>
            <Discret>{estAtteint(o, etat.bornes) ? 'atteint, ' : ''}borne {o.borneCible}</Discret>
            {o.id === 'course' || estAtteint(o, etat.bornes) ? null : <Puce libelle="Retirer" onPress={() => supprimerObjectif(o.id)} />}
          </Ligne>
        ))}
      </ScrollView>
    </View>
    </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  rang: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  resume: { backgroundColor: C.objectif, color: C.encre, borderRadius: 14, padding: 14, fontSize: 15, fontFamily: P.gras, overflow: 'hidden' },
  fond: { flex: 1, backgroundColor: 'rgba(18,41,31,0.5)' },
  feuille: { ...FEUILLE_CENTREE, flex: 1, backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
});
