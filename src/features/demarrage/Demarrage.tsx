import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { apiDisponible } from '@/api/client';
import { Barre, Bouton, Discret, Ecran, Lien, Puce, Texte, Titre } from '@/components/ui';
import { Agenda, Champ, FeuilleBas, ListeNombres } from '@/components/ui/Selection';
import { Tuiles } from '@/components/ui/Tuiles';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import {
  choisirCourse, COURSES, dateDansJours, dateLisible, DELAI_COURSE_JOURS, delaiLisible, distancesTrail, estTrail, manqueObjectif, manqueToi, mesureSuivante,
  MESURES, poidsVisables, poidsVise, REPONSES_VIDES, versProfil, viseUnPoids, type Mesure, type Reponses,
  LIEUX, MATERIEL, PARALLELES, SEXES, ZONES,
} from '@/core';
import { Atelier } from '@/features/avatar/Atelier';
import { Connexion } from '@/features/compte/Connexion';
import { DecorCourse } from '@/features/seance/Decors';
import { useApp } from '@/state/store';


const basculer = <T,>(liste: T[], x: T) => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x]);

/** Le démarrage : son avatar, puis deux écrans courts (toi, ton objectif). Une touche par réponse. */
export function Demarrage() {
  const { creerProfil, etat } = useApp();
  const { height } = useWindowDimensions();
  const [connexion, setConnexion] = useState(false);
  const [avatarPret, setAvatarPret] = useState(false);
  const [etape, setEtape] = useState<0 | 1>(0);
  const [r, setR] = useState<Reponses>(REPONSES_VIDES);
  const [feuille, setFeuille] = useState<Mesure | 'date' | 'km' | 'cible' | null>(null);
  /** On a touché « Continuer » trop tôt : on dit ce qui manque, jusqu'à ce que ce soit réglé. */
  const [insiste, setInsiste] = useState(false);
  const maj = (partiel: Partial<Reponses>) => setR((x) => ({ ...x, ...partiel }));
  const fermer = () => setFeuille(null);

  const manque = etape === 0 ? manqueToi(r) : manqueObjectif(r);
  const suivant = () => {
    if (manque) return setInsiste(true);
    setInsiste(false);
    if (etape === 0) return setEtape(1);
    const profil = versProfil(r);
    if (profil) creerProfil(profil);
  };
  const retour = () => {
    setInsiste(false);
    if (etape === 1) setEtape(0);
    else setAvatarPret(false);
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

  // Homme ou femme, puis âge, poids et taille s'enchaînent : la feuille ne se referme qu'à la dernière réponse.
  const choisirSexe = (sexe: 'Homme' | 'Femme') => { maj({ sexe }); setFeuille(mesureSuivante(r)); };
  const choisirMesure = (cle: Mesure, v: number) => {
    const suite = { ...r, [cle]: v, ...(cle === 'poidsKg' ? { poidsCibleKg: null } : null) };
    setR(suite);
    setFeuille(mesureSuivante(suite));
  };
  const prendreCourse = (c: NonNullable<Reponses['course']>) => {
    setR(choisirCourse(r, c));
    if (c !== 'aucune' && !r.date) setFeuille('date');
  };
  const mesure = MESURES.find((m) => m.cle === feuille);
  const vise = poidsVise(r);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.papier }}>
      <ScrollView key={etape} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.contenu, etape === 1 && { gap: 12 }]}>
        <View style={s.tete}>
          <Titre taille={34}>{etape === 0 ? 'Ton profil' : 'Ton objectif'}</Titre>
          <Discret>Étape {etape + 1}/2</Discret>
        </View>
        <Barre ratio={(etape + 1) / 2} hauteur={6} />

        {etape === 0 ? (
          <>
            {height >= 820 ? <View style={s.accueil}><DecorCourse /></View> : null}
            <TextInput style={s.saisie} accessibilityLabel="Ton prénom" placeholder="Ton prénom" placeholderTextColor={C.discret} maxLength={40} value={r.prenom} onChangeText={(prenom) => maj({ prenom })} autoComplete="given-name" returnKeyType="done" />
            <Tuiles unique serre choix={SEXES} choisis={r.sexe ? [r.sexe] : []} onChoix={choisirSexe} />
            <View style={s.rangee}>
              {MESURES.map((m) => <Champ key={m.cle} compact icone={({ age: 'age', poidsKg: 'poids', tailleCm: 'taille' } as const)[m.cle]} libelle={m.nom} valeur={r[m.cle] === null ? null : `${r[m.cle]} ${m.unite}`} onPress={() => setFeuille(m.cle)} />)}
            </View>
            <View style={s.groupe}>
              <Text style={s.question}>Zones sensibles <Text style={s.facultatif}>(facultatif)</Text></Text>
              <Tuiles serre colonnes={4} choix={ZONES} choisis={r.zones} onChoix={(x) => maj({ zones: basculer(r.zones, x) })} />
            </View>
            <Accord coche={r.consentement} onPress={() => maj({ consentement: !r.consentement })} />
          </>
        ) : (
          <>
            <View style={s.groupe}>
              <Text style={s.question}>Ta prochaine course</Text>
              <Tuiles unique serre colonnes={4} choix={COURSES} choisis={r.course ? [r.course === 'aucune' ? 'Pas de course' : r.course] : []} onChoix={(x) => prendreCourse(x === 'Pas de course' ? 'aucune' : x)} />
            </View>
            {r.course && r.course !== 'aucune' ? (
              <View style={s.groupe}>
                <Champ icone="date" libelle="Date" valeur={r.date ? dateLisible(r.date) : null} detail={r.date ? delaiLisible(r.date) : undefined} onPress={() => setFeuille('date')} />
                {estTrail(r.course) ? <Champ icone="distance" libelle="Distance" valeur={`${r.km} km`} onPress={() => setFeuille('km')} /> : null}
                <TextInput style={s.saisie} accessibilityLabel="Nom de la course, facultatif" placeholder="Son nom (facultatif)" placeholderTextColor={C.discret} maxLength={60} value={r.nomCourse} onChangeText={(nomCourse) => maj({ nomCourse })} returnKeyType="done" />
              </View>
            ) : null}
            <View style={s.groupe}>
              <Text style={s.question}>En parallèle <Text style={s.facultatif}>(facultatif)</Text></Text>
              <Tuiles serre colonnes={4} choix={PARALLELES} choisis={r.enParallele} onChoix={(x) => maj({ enParallele: basculer(r.enParallele, x) })} />
              {viseUnPoids(r) ? (
                <Champ icone="cible" libelle="Poids visé" valeur={`${vise} kg`} detail={vise === r.poidsKg ? "comme aujourd'hui" : `${r.poidsKg} kg aujourd'hui`} onPress={() => setFeuille('cible')} />
              ) : null}
            </View>
            <View style={s.groupe}>
              <Text style={s.question}>{"Jours d'entraînement par semaine"}</Text>
              <View style={[s.rangee, { gap: 6 }]}>
                {[1, 2, 3, 4, 5, 6, 7].map((n) => <Puce key={n} etire libelle={String(n)} actif={r.seances === n} onPress={() => maj({ seances: n })} />)}
              </View>
            </View>
            <View style={s.groupe}>
              <Text style={s.question}>{"Où tu t'entraînes"}</Text>
              <Tuiles unique serre choix={LIEUX} choisis={[r.lieu]} onChoix={(lieu) => maj({ lieu })} />
              {r.lieu === 'Maison' ? <Tuiles serre colonnes={4} choix={MATERIEL} choisis={r.materiel} onChoix={(x) => maj({ materiel: basculer(r.materiel, x) })} /> : null}
            </View>
          </>
        )}
      </ScrollView>

      <View style={s.bas}>
        {insiste && manque ? <Texte style={s.manque}>{manque}</Texte> : null}
        <View style={s.rangee}>
          <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={retour} style={({ pressed }) => [s.retour, pressed && { opacity: 0.7 }]}><Text style={s.fleche}>‹</Text></Pressable>
          <View style={{ flex: 1 }}><Bouton titre={etape === 0 ? 'Continuer' : 'Créer mon plan'} onPress={suivant} /></View>
        </View>
      </View>

      {mesure ? (
        <FeuilleBas titre={`${mesure.titre} (${mesure.unite})`} fermer={fermer}>
          <ListeNombres key={mesure.cle} valeurs={mesure.valeurs} valeur={r[mesure.cle]} repere={mesure.repere} unite={mesure.unite} choisir={(v) => choisirMesure(mesure.cle, v)} />
        </FeuilleBas>
      ) : null}
      {feuille === 'date' ? (
        <FeuilleBas titre="C'est quel jour ?" fermer={fermer}>
          <Agenda valeur={r.date} min={dateDansJours(DELAI_COURSE_JOURS)} choisir={(date) => { maj({ date }); fermer(); }} />
        </FeuilleBas>
      ) : null}
      {feuille === 'km' ? (
        <FeuilleBas titre="Distance (km)" fermer={fermer}>
          <ListeNombres valeurs={distancesTrail(r.course)} valeur={r.km} repere={r.km} unite="km" choisir={(km) => { maj({ km }); fermer(); }} />
        </FeuilleBas>
      ) : null}
      {feuille === 'cible' && r.poidsKg !== null ? (
        <FeuilleBas titre="Poids visé (kg)" fermer={fermer}>
          <View style={{ paddingHorizontal: 20 }}><Discret>Seuls les poids sans danger pour ta taille sont proposés. Un doute ? Parles-en à un médecin ou à un diététicien.</Discret></View>
          <ListeNombres valeurs={poidsVisables(r)} valeur={vise} repere={r.poidsKg} unite="kg" choisir={(poidsCibleKg) => { maj({ poidsCibleKg }); fermer(); }} />
        </FeuilleBas>
      ) : null}
    </SafeAreaView>
  );
}

/** L'accord pour les données de santé : une vraie case, jamais cochée d'avance. */
function Accord({ coche, onPress }: { coche: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: coche }} aria-checked={coche} onPress={onPress} style={({ pressed }) => [s.accord, pressed && { opacity: 0.7 }]}>
      <View style={[s.carre, coche && { backgroundColor: C.accent, borderColor: C.accent }]}><Text style={s.coche}>{coche ? '✓' : ''}</Text></View>
      <View style={{ flex: 1 }}>
        <Texte style={{ fontFamily: P.gras }}>{"J'accepte l'usage de mes données de santé"}</Texte>
        <Discret>Mon profil et mes zones sensibles, puis mon sommeil et mes douleurs : ils servent à calculer mon plan, mes repas et mon feu du jour. Supprimables à tout moment.</Discret>
      </View>
    </Pressable>
  );
}

const LARGEUR = { width: '100%', maxWidth: 560, alignSelf: 'center' } as const;
const s = StyleSheet.create({
  contenu: { ...LARGEUR, padding: 20, paddingTop: 8, paddingBottom: 14, gap: 16 },
  tete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  accueil: { height: 170, marginHorizontal: -20 },
  rangee: { flexDirection: 'row', gap: 8 },
  groupe: { gap: 8 },
  question: { color: C.nuit, fontSize: 17, lineHeight: 23, fontFamily: P.gras },
  facultatif: { color: C.discret, fontSize: 14, fontFamily: P.demi },
  saisie: { minHeight: 54, borderRadius: 18, backgroundColor: C.craie, color: C.nuit, fontSize: 17, fontFamily: P.demi, paddingHorizontal: 18 },
  accord: { flexDirection: 'row', gap: 14, minHeight: 48 },
  carre: { width: 30, height: 30, borderRadius: 9, borderWidth: 2.5, borderColor: C.nuit, alignItems: 'center', justifyContent: 'center' },
  coche: { color: C.blanc, fontFamily: P.gras, fontSize: 18, lineHeight: 22 },
  bas: { ...LARGEUR, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14, gap: 8, borderTopWidth: 1, borderColor: C.ligne },
  manque: { fontFamily: P.gras, textAlign: 'center' },
  retour: { width: 60, height: 60, borderRadius: 20, backgroundColor: C.craie, alignItems: 'center', justifyContent: 'center' },
  fleche: { color: C.nuit, fontFamily: P.demi, fontSize: 34, lineHeight: 38 },
});
