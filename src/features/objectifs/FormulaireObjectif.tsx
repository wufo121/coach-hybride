import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bouton, Compteur, Discret, Ligne, Puce, Puces, Texte, Titre } from '@/components/ui';
import { Agenda, Champ, FeuilleBas } from '@/components/ui/Selection';
import { Tuiles } from '@/components/ui/Tuiles';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { dateDansJours, dateLisible, DELAI_OBJECTIF_JOURS, delaiLisible, DISTANCES, estAtteint, joursAvantCourse, placerObjectif } from '@/core';
import { useApp } from '@/state/store';

type Type = 'course' | 'poids' | 'force';
const TEMPS: Record<(typeof DISTANCES)[number], number> = { '5 km': 20, '10 km': 40, Semi: 90, Marathon: 195 };
const duree = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}` : `${min} min`);

/** La feuille des objectifs : choisir une ville-étape sur la route, ou en retirer une. */
export function FormulaireObjectif({ fermer }: { fermer: () => void }) {
  const { etat, ajouterObjectif, supprimerObjectif } = useApp();
  const profil = etat.profil!;
  const [type, setType] = useState<Type>('course');
  const [distance, setDistance] = useState<(typeof DISTANCES)[number]>('10 km');
  const [minutes, setMinutes] = useState(40);
  const [poids, setPoids] = useState(profil.poidsCibleKg);
  const [exercice, setExercice] = useState('Squat');
  const [charge, setCharge] = useState(120);
  const [date, setDate] = useState(() => dateDansJours(28));
  const [agenda, setAgenda] = useState(false);
  const jours = joursAvantCourse(date);
  const libelle = type === 'course' ? `${distance} en ${duree(minutes)}` : type === 'poids' ? `Peser ${poids} kg` : `${exercice} à ${String(charge).replace('.', ',')} kg`;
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
            <Tuiles unique colonnes={4} choix={DISTANCES} choisis={[distance]} onChoix={(d) => { setDistance(d); setMinutes(TEMPS[d]); }} />
            <Compteur libelle="Temps visé" valeur={duree(minutes)} onMoins={() => setMinutes(Math.max(10, minutes - 1))} onPlus={() => setMinutes(minutes + 1)} />
          </>
        ) : type === 'poids' ? (
          <Compteur libelle="Poids visé" valeur={`${poids} kg`} onMoins={() => setPoids(poids - 1)} onPlus={() => setPoids(poids + 1)} />
        ) : (
          <>
            <Puces>{['Squat', 'Développé couché', 'Soulevé de terre'].map((e) => <Puce key={e} libelle={e} actif={exercice === e} onPress={() => setExercice(e)} />)}</Puces>
            <Compteur libelle="Charge visée" valeur={`${String(charge).replace('.', ',')} kg`} onMoins={() => setCharge(Math.max(20, charge - 2.5))} onPlus={() => setCharge(charge + 2.5)} />
          </>
        )}
        <Champ icone="date" libelle="Date" valeur={dateLisible(date)} detail={delaiLisible(date)} onPress={() => setAgenda(true)} />
        <Text style={s.resume}>{libelle} · borne {borne}, {delaiLisible(date)}</Text>
        <Bouton titre="Placer sur la route" onPress={() => { ajouterObjectif(libelle, type, jours); fermer(); }} />
        {etat.objectifs.map((o) => (
          <Ligne key={o.id}>
            <Texte style={{ flex: 1, fontFamily: P.demi }}>{o.libelle}</Texte>
            <Discret>{estAtteint(o, etat.bornes) ? 'atteint, ' : ''}borne {o.borneCible}</Discret>
            {o.id === 'course' || estAtteint(o, etat.bornes) ? null : <Puce libelle="Retirer" onPress={() => supprimerObjectif(o.id)} />}
          </Ligne>
        ))}
      </ScrollView>
      {agenda ? (
        <FeuilleBas titre="C'est pour quel jour ?" fermer={() => setAgenda(false)}>
          <Agenda valeur={date} min={dateDansJours(DELAI_OBJECTIF_JOURS)} choisir={(d) => { setDate(d); setAgenda(false); }} />
        </FeuilleBas>
      ) : null}
    </View>
    </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  rang: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  resume: { backgroundColor: C.objectif, color: C.encre, borderRadius: 14, padding: 14, fontSize: 15, fontFamily: P.gras, overflow: 'hidden' },
  fond: { flex: 1, backgroundColor: 'rgba(18,41,31,0.5)' },
  feuille: { flex: 1, backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
});
