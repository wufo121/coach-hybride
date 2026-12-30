import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bouton, Compteur, Discret, Ligne, Puce, Puces, Texte, Titre } from '@/components/ui';
import { Agenda, Champ, FeuilleBas } from '@/components/ui/Selection';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { dateDansJours, dateLisible, DELAI_OBJECTIF_JOURS, delaiLisible, estAtteint, joursAvantCourse, kmEffort, placerObjectif } from '@/core';
import { useApp } from '@/state/store';

type Type = 'course' | 'poids' | 'force';
const TEMPS: Record<string, number> = { '5 km': 20, '10 km': 40, Semi: 90, Marathon: 195, Trail: 280 };
/** Point de départ du temps visé en trail : 8 min par km-effort, arrondi à 5 min. À ajuster par la personne. */
const tempsTrail = (km: number, denivele: number) => Math.round((kmEffort(km, denivele) * 8) / 5) * 5;
const duree = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}` : `${min} min`);

/** La feuille des objectifs : choisir une ville-étape sur la route, ou en retirer une. */
export function FormulaireObjectif({ fermer }: { fermer: () => void }) {
  const { etat, ajouterObjectif, supprimerObjectif } = useApp();
  const profil = etat.profil!;
  const [type, setType] = useState<Type>('course');
  const [distance, setDistance] = useState('10 km');
  const [minutes, setMinutes] = useState(40);
  const [km, setKm] = useState(25);
  const [denivele, setDenivele] = useState(1000);
  const trail = distance === 'Trail';
  const reglerTrail = (k: number, d: number) => { const m = Math.min(d, k * 100); setKm(k); setDenivele(m); setMinutes(tempsTrail(k, m)); };
  const [poids, setPoids] = useState(profil.poidsCibleKg);
  const [exercice, setExercice] = useState('Squat');
  const [charge, setCharge] = useState(120);
  const [date, setDate] = useState(() => dateDansJours(28));
  const [agenda, setAgenda] = useState(false);
  const jours = joursAvantCourse(date);
  const libelle = type === 'course' ? `${trail ? `Trail ${km} km, D+ ${denivele} m,` : distance} en ${duree(minutes)}` : type === 'poids' ? `Peser ${poids} kg` : `${exercice} à ${String(charge).replace('.', ',')} kg`;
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
            <Puces>{Object.keys(TEMPS).map((d) => <Puce key={d} libelle={d} actif={distance === d} onPress={() => { setDistance(d); setMinutes(d === 'Trail' ? tempsTrail(km, denivele) : TEMPS[d]); }} />)}</Puces>
            {trail ? (
              <>
                <Compteur libelle="Distance" valeur={`${km} km`} onMoins={() => reglerTrail(Math.max(5, km - 5), denivele)} onPlus={() => reglerTrail(Math.min(350, km + 5), denivele)} />
                <Compteur libelle="Dénivelé" valeur={`${denivele} m`} onMoins={() => reglerTrail(km, Math.max(0, denivele - 100))} onPlus={() => reglerTrail(km, denivele + 100)} />
              </>
            ) : null}
            <Compteur libelle="Temps visé" valeur={duree(minutes)} onMoins={() => setMinutes(Math.max(10, minutes - (trail ? 5 : 1)))} onPlus={() => setMinutes(minutes + (trail ? 5 : 1))} />
          </>
        ) : type === 'poids' ? (
          <Compteur libelle="Poids visé" valeur={`${poids} kg`} onMoins={() => setPoids(poids - 1)} onPlus={() => setPoids(poids + 1)} />
        ) : (
          <>
            <Puces>{['Squat', 'Développé couché', 'Soulevé de terre'].map((e) => <Puce key={e} libelle={e} actif={exercice === e} onPress={() => setExercice(e)} />)}</Puces>
            <Compteur libelle="Charge visée" valeur={`${String(charge).replace('.', ',')} kg`} onMoins={() => setCharge(Math.max(20, charge - 2.5))} onPlus={() => setCharge(charge + 2.5)} />
          </>
        )}
        <Champ libelle="Date" valeur={dateLisible(date)} detail={delaiLisible(date)} onPress={() => setAgenda(true)} />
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
