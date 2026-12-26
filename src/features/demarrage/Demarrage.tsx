import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { apiDisponible } from '@/api/client';
import { Bouton, Compteur, Discret, Ecran, Lien, Puce, Puces, Barre, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { borner, dateDansSemaines, type ObjectifParallele, type Profil, type TypeCourse } from '@/core';
import { Atelier } from '@/features/avatar/Atelier';
import { Connexion } from '@/features/compte/Connexion';
import { DecorCourse } from '@/features/seance/Decors';
import { useApp } from '@/state/store';

const COURSES: TypeCourse[] = ['Hyrox', '10 km', 'Semi', 'Marathon', 'Trail', 'Ultra-trail'];
const KM: Record<TypeCourse, number> = { Hyrox: 0, '10 km': 10, Semi: 21, Marathon: 42, Trail: 40, 'Ultra-trail': 140 };
const PARALLELES: ObjectifParallele[] = ['Plus de muscle', 'Prise de force', 'Perte de gras', 'Forme générale'];
export const MATERIEL = ['Haltères', 'Kettlebell', 'Barre + poids', 'Banc', 'Barre de traction', 'Élastiques', 'Corde à sauter', 'Rameur'];
export const ZONES = ['Genou', 'Dos', 'Épaule', 'Cheville'];

const basculer = <T,>(liste: T[], x: T) => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x]);

/** Le démarrage : son avatar, puis trois écrans (profil, objectifs, entraînement). */
export function Demarrage() {
  const { creerProfil, etat } = useApp();
  const [connexion, setConnexion] = useState(false);
  const [avatarPret, setAvatarPret] = useState(false);
  const [etape, setEtape] = useState(0);
  const [semaines, setSemaines] = useState(16);
  const [consentement, setConsentement] = useState(false);
  const [p, setP] = useState<Profil>({
    prenom: '', age: 25, poidsKg: 70, tailleCm: 175, sexe: 'Homme', course: null, enParallele: [], poidsCibleKg: 70,
    seancesParSemaine: 4, lieu: 'Salle complète', materielMaison: [], zonesSensibles: [],
  });
  const maj = (partiel: Partial<Profil>) => setP((x) => ({ ...x, ...partiel }));
  const choisirCourse = (type: TypeCourse | null) =>
    maj({ course: type ? { type, nom: p.course?.type === type ? p.course.nom : type, km: KM[type], date: dateDansSemaines(semaines) } : null });

  const suivant = () => {
    if (etape < 2) return setEtape(etape + 1);
    creerProfil({ ...p, prenom: p.prenom.trim() || 'Athlète', course: p.course ? { ...p.course, date: dateDansSemaines(semaines) } : null });
  };

  if (connexion) {
    return (
      <Ecran>
        <Titre>Content de te revoir</Titre>
        <Connexion />
        <Bouton titre="Retour" variante="contour" onPress={() => setConnexion(false)} />
      </Ecran>
    );
  }

  if (!avatarPret) {
    return (
      <Atelier titre="Crée ton avatar" bas={<>
        <Bouton titre="C'est moi" onPress={() => setAvatarPret(true)} />
        {apiDisponible && !etat.jeton ? <Lien titre="J'ai déjà un compte" onPress={() => setConnexion(true)} /> : null}
      </>} />
    );
  }

  return (
    <Ecran>
      <Discret>Étape {etape + 1}/3</Discret>
      <Titre>{['Ton profil', 'Tes objectifs', 'Ton rythme'][etape]}</Titre>
      <Barre ratio={(etape + 1) / 3} hauteur={6} />

      {etape === 0 ? (
        <>
          <View style={s.accueil}><DecorCourse /></View>
          <Texte>À toi de jouer. On règle ton profil en une minute.</Texte>
          <TextInput style={s.champ} placeholder="Ton prénom" placeholderTextColor={C.discret} value={p.prenom} onChangeText={(prenom) => maj({ prenom })} autoComplete="given-name" />
          <View>
            <Compteur libelle="Âge" valeur={`${p.age} ans`} onMoins={() => maj({ age: borner('age', p.age - 1) })} onPlus={() => maj({ age: borner('age', p.age + 1) })} />
            <Compteur libelle="Poids" valeur={`${p.poidsKg} kg`} onMoins={() => { const v = borner('poidsKg', p.poidsKg - 1); maj({ poidsKg: v, poidsCibleKg: v }); }} onPlus={() => { const v = borner('poidsKg', p.poidsKg + 1); maj({ poidsKg: v, poidsCibleKg: v }); }} />
            <Compteur libelle="Taille" valeur={`${p.tailleCm} cm`} onMoins={() => maj({ tailleCm: borner('tailleCm', p.tailleCm - 1) })} onPlus={() => maj({ tailleCm: borner('tailleCm', p.tailleCm + 1) })} />
          </View>
          <Puces>
            {(['Homme', 'Femme'] as const).map((x) => <Puce key={x} libelle={x} actif={p.sexe === x} onPress={() => maj({ sexe: x })} />)}
          </Puces>
        </>
      ) : null}

      {etape === 1 ? (
        <>
          <Texte style={s.question}>Ta prochaine course</Texte>
          <Puces>
            {COURSES.map((x) => <Puce key={x} libelle={x} actif={p.course?.type === x} onPress={() => choisirCourse(x)} />)}
            <Puce libelle="Pas de course" actif={!p.course} onPress={() => choisirCourse(null)} />
          </Puces>
          {p.course ? (
            <View>
              <TextInput style={s.champ} placeholder="Nom de la course" placeholderTextColor={C.discret} value={p.course.nom} onChangeText={(nom) => maj({ course: { ...p.course!, nom } })} />
              {p.course.type === 'Trail' || p.course.type === 'Ultra-trail' ? (
                <Compteur libelle="Distance" valeur={`${p.course.km} km`} onMoins={() => maj({ course: { ...p.course!, km: Math.max(15, p.course!.km - 5) } })} onPlus={() => maj({ course: { ...p.course!, km: p.course!.km + 5 } })} />
              ) : null}
              <Compteur libelle="Dans" valeur={`${semaines} sem.`} onMoins={() => setSemaines(Math.max(2, semaines - 1))} onPlus={() => setSemaines(semaines + 1)} />
            </View>
          ) : null}
          <Texte style={s.question}>En parallèle</Texte>
          <Puces>
            {PARALLELES.map((x) => <Puce key={x} libelle={x} actif={p.enParallele.includes(x)} onPress={() => maj({ enParallele: basculer(p.enParallele, x) })} />)}
          </Puces>
          <Compteur libelle={`Poids cible (actuel ${p.poidsKg} kg)`} valeur={`${p.poidsCibleKg} kg`} onMoins={() => maj({ poidsCibleKg: borner('poidsCibleKg', p.poidsCibleKg - 1) })} onPlus={() => maj({ poidsCibleKg: borner('poidsCibleKg', p.poidsCibleKg + 1) })} />
        </>
      ) : null}

      {etape === 2 ? (
        <>
          <Compteur libelle="Séances par semaine" valeur={String(p.seancesParSemaine)} onMoins={() => maj({ seancesParSemaine: borner('seancesParSemaine', p.seancesParSemaine - 1) })} onPlus={() => maj({ seancesParSemaine: borner('seancesParSemaine', p.seancesParSemaine + 1) })} />
          <Texte style={s.question}>Où tu t'entraînes</Texte>
          <Puces>
            {(['Salle complète', 'Maison'] as const).map((x) => <Puce key={x} libelle={x} actif={p.lieu === x} onPress={() => maj({ lieu: x })} />)}
          </Puces>
          {p.lieu === 'Maison' ? (
            <Puces>
              {MATERIEL.map((x) => <Puce key={x} libelle={x} actif={p.materielMaison.includes(x)} onPress={() => maj({ materielMaison: basculer(p.materielMaison, x) })} />)}
            </Puces>
          ) : null}
          <Texte style={s.question}>Zones sensibles</Texte>
          <Puces>
            {ZONES.map((x) => <Puce key={x} libelle={x} actif={p.zonesSensibles.includes(x)} onPress={() => maj({ zonesSensibles: basculer(p.zonesSensibles, x) })} />)}
          </Puces>
          <Discret>Sommeil, douleurs et fréquence cardiaque servent à calculer ton feu du jour. Supprimables à tout moment.</Discret>
          <Puce libelle={consentement ? '✓ J\'accepte ce traitement' : 'J\'accepte ce traitement'} actif={consentement} onPress={() => setConsentement(!consentement)} />
        </>
      ) : null}

      <View style={{ gap: 10, marginTop: 8 }}>
        <Bouton titre={etape === 2 ? 'Créer mon plan' : 'Continuer'} inactif={etape === 2 && !consentement} onPress={suivant} />
        <Bouton titre="Retour" variante="contour" onPress={() => (etape > 0 ? setEtape(etape - 1) : setAvatarPret(false))} />
      </View>
    </Ecran>
  );
}

const s = StyleSheet.create({
  accueil: { height: 230, marginHorizontal: -20 },
  champ: { minHeight: 54, borderRadius: 18, backgroundColor: C.craie, color: C.nuit, fontSize: 17, fontFamily: P.demi, paddingHorizontal: 20, marginBottom: 6 },
  question: { fontSize: 18, fontFamily: P.gras },
});
