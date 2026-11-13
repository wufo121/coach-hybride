import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { apiDisponible } from '@/api/client';
import { Bloc, Bouton, Compteur, Discret, Ecran, Puce, Puces, Section, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { borner, joursAvantCourse } from '@/core';
import { MATERIEL, ZONES } from '@/features/demarrage/Demarrage';
import { useApp } from '@/state/store';

const basculer = (liste: string[], x: string) => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x]);

/** Onglet Profil : réglages, matériel, compte, suppression des données. */
export function Profil() {
  const app = useApp();
  const { etat, majProfil } = app;
  const p = etat.profil!;
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [confirmer, setConfirmer] = useState(false);

  const connecter = async (nouveau: boolean) => {
    setErreur(await app.seConnecter(email.trim(), motDePasse, nouveau));
  };

  return (
    <Ecran>
      <View>
        <Discret>{p.age} ans · {p.tailleCm} cm</Discret>
        <Titre taille={56}>{p.prenom}</Titre>
      </View>

      <Bloc>
        {p.course ? (
          <>
            <Discret>{p.course.type}{p.course.km ? ` · ${p.course.km} km` : ''} · {new Date(`${p.course.date}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</Discret>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <Titre taille={30} style={{ flex: 1 }}>{p.course.nom}</Titre>
              <Titre taille={24} style={{ color: C.objectif }}>J-{joursAvantCourse(p.course.date)}</Titre>
            </View>
          </>
        ) : <Titre taille={30}>Pas de course</Titre>}
        {p.enParallele.length ? <Discret>{p.enParallele.join(' · ')}</Discret> : null}
        <Discret>Poids {p.poidsKg} → {p.poidsCibleKg} kg</Discret>
      </Bloc>

      <View>
        <Compteur libelle="Poids" valeur={`${p.poidsKg} kg`} onMoins={() => majProfil({ poidsKg: borner('poidsKg', p.poidsKg - 1) })} onPlus={() => majProfil({ poidsKg: borner('poidsKg', p.poidsKg + 1) })} />
        <Compteur libelle="Poids cible" valeur={`${p.poidsCibleKg} kg`} onMoins={() => majProfil({ poidsCibleKg: borner('poidsCibleKg', p.poidsCibleKg - 1) })} onPlus={() => majProfil({ poidsCibleKg: borner('poidsCibleKg', p.poidsCibleKg + 1) })} />
        <Compteur libelle="Séances par semaine" valeur={String(p.seancesParSemaine)} onMoins={() => majProfil({ seancesParSemaine: borner('seancesParSemaine', p.seancesParSemaine - 1) })} onPlus={() => majProfil({ seancesParSemaine: borner('seancesParSemaine', p.seancesParSemaine + 1) })} />
      </View>

      <Section>Matériel</Section>
      <Puces>
        {(['Salle complète', 'Maison'] as const).map((x) => <Puce key={x} libelle={x} actif={p.lieu === x} onPress={() => majProfil({ lieu: x })} />)}
      </Puces>
      {p.lieu === 'Maison' ? (
        <Puces>{MATERIEL.map((x) => <Puce key={x} libelle={x} actif={p.materielMaison.includes(x)} onPress={() => majProfil({ materielMaison: basculer(p.materielMaison, x) })} />)}</Puces>
      ) : null}

      <Section>Zones sensibles</Section>
      <Puces>{ZONES.map((x) => <Puce key={x} libelle={x} actif={p.zonesSensibles.includes(x)} onPress={() => majProfil({ zonesSensibles: basculer(p.zonesSensibles, x) })} />)}</Puces>

      <Section>Compte</Section>
      {etat.jeton ? (
        <>
          <Texte>Connecté : {etat.email}</Texte>
          {etat.messageSync ? <Discret>{etat.messageSync}</Discret> : null}
          <Bouton titre="Se déconnecter" variante="contour" onPress={app.seDeconnecter} />
        </>
      ) : apiDisponible ? (
        <>
          <Discret>Un compte sauvegarde tes séances sur le serveur.</Discret>
          <TextInput style={s.champ} placeholder="E-mail" placeholderTextColor={C.discretSombre} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          <TextInput style={s.champ} placeholder="Mot de passe (8 caractères min.)" placeholderTextColor={C.discretSombre} secureTextEntry value={motDePasse} onChangeText={setMotDePasse} />
          {erreur ? <Texte style={{ fontWeight: '700' }}>⚠ {erreur}</Texte> : null}
          <Bouton titre="Créer mon compte" inactif={motDePasse.length < 8 || !email.includes('@')} onPress={() => connecter(true)} />
          <Bouton titre="J'ai déjà un compte" variante="contour" inactif={motDePasse.length < 8 || !email.includes('@')} onPress={() => connecter(false)} />
        </>
      ) : (
        <Discret>Mode local : rien n'est sauvegardé quand tu fermes l'app. Lance le backend et renseigne EXPO_PUBLIC_API_URL dans .env pour créer un compte (voir ETAPES.md).</Discret>
      )}

      <Section>Confidentialité</Section>
      {confirmer ? (
        <Bloc>
          <Texte>Tout sera effacé : profil, check-ins, séances{etat.jeton ? ', et ton compte sur le serveur' : ''}.</Texte>
          <Bouton titre="Supprimer définitivement" onPress={() => { void app.toutEffacer(); }} />
          <Bouton titre="Annuler" variante="contour" onPress={() => setConfirmer(false)} />
        </Bloc>
      ) : <Bouton titre="Supprimer mon compte et mes données" variante="contour" onPress={() => setConfirmer(true)} />}
    </Ecran>
  );
}

const s = StyleSheet.create({
  champ: { minHeight: 54, borderRadius: 27, backgroundColor: C.encre2, color: C.ivoire, fontSize: 16, paddingHorizontal: 20 },
});
