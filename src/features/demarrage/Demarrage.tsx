import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { apiDisponible } from '@/api/client';
import { Bouton, Discret, Ecran, Lien, Puce, Puces, Texte, Titre } from '@/components/ui';
import { Case, ChampNombre, Choix } from '@/components/ui/Champs';
import { Avatar, Silhouette } from '@/components/ui/avatar/Avatar';
import { POSES } from '@/components/ui/avatar/poses';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import {
  avatarAuHasard, AVATARS_EXPRESS, corpsDe, COURSES_VISEES, DISTANCES_CHRONO, ecransInscription, estTrail, KM_COURSE, limitesPoidsCible, lireAvatar, lireReponses, manque,
  MATERIEL, MUSCU, NIVEAUX, perteDeconseillee, premierIncomplet, REPONSES_VIDES, versProfil, VOLUMES, ZONES, type EcranInscription, type ObjectifParallele, type Reponses,
} from '@/core';
import { Connexion } from '@/features/compte/Connexion';
import { Politique } from '@/features/confidentialite/Politique';
import { DecorCourse } from '@/features/seance/Decors';
import { garderBrouillon, lireBrouillon, oublierBrouillon } from '@/state/brouillon';
import { useApp } from '@/state/store';

import { Page } from './Page';
import { PlanPret } from './PlanPret';

const PARALLELES: ObjectifParallele[] = ['Plus de muscle', 'Prise de force', 'Perte de gras', 'Forme générale'];
const basculer = <T,>(liste: T[], x: T) => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x]);
/** Le temps de voir sa réponse cochée avant de changer d'écran. */
const PAUSE_MS = 220;
/** Retirer son accord efface les réponses qui en dépendaient. */
const SANS_ACCORD: Partial<Reponses> = { consentement: false, sexe: null, age: null, tailleCm: null, poidsKg: null, butPoids: null, poidsCibleKg: null, zones: [] };

type Vue = 'promesse' | 'connexion' | EcranInscription;

/** Le démarrage : la promesse, une question par écran (l'objectif d'abord), l'avatar, puis le plan. */
export function Demarrage() {
  const { creerProfil, majAvatar, etat } = useApp();
  const [vue, setVue] = useState<Vue>('promesse');
  const [r, setR] = useState<Reponses>(REPONSES_VIDES);
  const [erreur, setErreur] = useState<string | null>(null);
  const [politique, setPolitique] = useState(false);
  const [charge, setCharge] = useState(false);
  const [repris, setRepris] = useState(false);
  const minuterie = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const ecrans = ecransInscription(r);
  const rang = ecrans.indexOf(vue as EcranInscription);

  // Reprise : on retrouve ses réponses, et l'écran où on s'était arrêté.
  useEffect(() => {
    void lireBrouillon().catch(() => null).then((b) => {
      if (b) {
        const lues = lireReponses(b.reponses);
        const liste = ecransInscription(lues);
        const incomplet = premierIncomplet(lues);
        const garde = liste.indexOf(b.ecran as EcranInscription);
        const max = incomplet ? liste.indexOf(incomplet) : liste.length - 1;
        if (garde > 0) { setVue(liste[Math.min(garde, max)]); setRepris(true); }
        setR(lues);
        majAvatar(lireAvatar(b.avatar));
      }
      setCharge(true);
    });
    return () => clearTimeout(minuterie.current);
  }, []);
  useEffect(() => {
    if (!charge || etat.profil || rang < 0) return;
    void garderBrouillon({ reponses: r, ecran: vue, avatar: etat.avatar }).catch(() => undefined);
  }, [charge, r, vue, rang, etat.avatar, etat.profil]);

  const maj = (partiel: Partial<Reponses>) => { setErreur(null); setR((x) => ({ ...x, ...partiel })); };
  const aller = (v: Vue) => { clearTimeout(minuterie.current); setErreur(null); setRepris(false); setVue(v); };
  const retour = () => aller(rang > 0 ? ecrans[rang - 1] : 'promesse');
  /** Une seule réponse possible : on la note et on passe à la suite. */
  const repondre = (partiel: Partial<Reponses>) => {
    maj(partiel);
    const suite = ecransInscription({ ...r, ...partiel });
    clearTimeout(minuterie.current);
    minuterie.current = setTimeout(() => aller(suite[suite.indexOf(vue as EcranInscription) + 1]), PAUSE_MS);
  };
  const continuer = () => {
    const m = manque(vue as EcranInscription, r);
    if (m) return setErreur(m);
    if (rang < ecrans.length - 1) return aller(ecrans[rang + 1]);
    const profil = versProfil(r);
    // Une réponse manque encore plus haut : on y retourne plutôt que de bloquer.
    if (!profil) return aller(premierIncomplet(r) ?? 'objectif');
    void oublierBrouillon().catch(() => undefined);
    creerProfil(profil);
  };

  // Le bouton retour d'Android remonte d'un écran au lieu de fermer l'app.
  useEffect(() => {
    const abonnement = BackHandler.addEventListener('hardwareBackPress', () => {
      if (etat.profil || vue === 'promesse') return false;
      retour();
      return true;
    });
    return () => abonnement.remove();
  });

  if (etat.profil) return <PlanPret />;
  if (!charge) return <View style={{ flex: 1, backgroundColor: C.papier }} />;
  if (vue === 'promesse') return <Promesse commencer={() => aller('objectif')} connexion={apiDisponible && !etat.jeton ? () => aller('connexion') : undefined} />;
  if (vue === 'connexion') {
    return (
      <Ecran>
        <Titre>Content de te revoir</Titre>
        <Connexion />
        <Bouton titre="Retour" variante="contour" onPress={() => aller('promesse')} />
      </Ecran>
    );
  }

  const page = (titre: string, aide: string | undefined, contenu: React.ReactNode, bouton: string | null = 'Continuer') => (
    <Page key={vue} titre={titre} aide={repris ? `On reprend là où tu t'étais arrêté. ${aide ?? ''}` : aide} avance={[rang + 1, ecrans.length]} retour={retour} erreur={erreur}
      bas={bouton ? <Bouton titre={bouton} onPress={continuer} /> : null}>
      {contenu}
    </Page>
  );
  /** Écran à une seule réponse : le bouton n'apparaît que si on revient sur une réponse déjà donnée. */
  const siRepondu = (v: unknown) => (v === null ? null : 'Continuer');

  switch (vue) {
    case 'objectif':
      return page('Tu prépares quoi ?', 'Ton plan est construit autour de cet objectif.', <>
        <View style={s.grille}>
          {COURSES_VISEES.map((x) => <View key={x} style={s.moitie}><Puce haute libelle={x} actif={r.course === x} onPress={() => repondre({ course: x, km: r.course === x ? r.km : estTrail(x) ? null : KM_COURSE[x], nomCourse: r.course === x ? r.nomCourse : '' })} /></View>)}
        </View>
        <Puce haute libelle="Pas de course en vue" actif={r.course === 'aucune'} onPress={() => repondre({ course: 'aucune' })} />
      </>, siRepondu(r.course));
    case 'date':
      return page("C'est dans combien de temps ?", 'Une estimation suffit.', <>
        <ChampNombre libelle="Dans" unite="sem." valeur={r.semaines} onValeur={(semaines) => maj({ semaines })} />
        <Puces>{[8, 12, 16, 24].map((n) => <Puce key={n} libelle={`${n} semaines`} actif={r.semaines === n} onPress={() => maj({ semaines: n })} />)}</Puces>
        {estTrail(r.course) ? <ChampNombre libelle="Distance de la course" unite="km" valeur={r.km} onValeur={(km) => maj({ km })} /> : null}
        <View style={{ gap: 8 }}>
          <Text style={s.question}>Son nom, si tu l'as</Text>
          <TextInput style={s.champ} accessibilityLabel="Nom de la course" placeholder="Facultatif" placeholderTextColor={C.discret} maxLength={60} value={r.nomCourse} onChangeText={(nomCourse) => maj({ nomCourse })} />
        </View>
      </>);
    case 'parallele':
      return page('Autre chose en parallèle ?', 'Plusieurs réponses possibles, ou aucune.', (
        <View style={{ gap: 10 }}>{PARALLELES.map((x) => <Choix key={x} titre={x} actif={r.enParallele.includes(x)} onPress={() => maj({ enParallele: basculer(r.enParallele, x) })} />)}</View>
      ), r.enParallele.length ? 'Continuer' : 'Non, continuer');
    case 'niveau':
      return page('Tu en es où en course ?', 'Tes allures et la longueur de tes séances en dépendent.', (
        <View style={{ gap: 10 }}>{NIVEAUX.map((x) => <Choix key={x.cle} titre={x.titre} detail={x.detail} actif={r.niveau === x.cle} onPress={() => repondre({ niveau: x.cle })} />)}</View>
      ), siRepondu(r.niveau));
    case 'reperes':
      return page('Combien tu cours par semaine ?', 'On part de là, et on monte doucement.', <>
        <View style={s.grille}>{VOLUMES.map((x) => <View key={x.km} style={s.moitie}><Puce haute libelle={x.libelle} actif={r.volumeKm === x.km} onPress={() => maj({ volumeKm: x.km })} /></View>)}</View>
        <View style={{ gap: 8 }}>
          <Text style={s.question}>Un chrono de moins de 6 mois ?</Text>
          <Discret>Facultatif. Il rend tes allures plus justes.</Discret>
          <Puces>{DISTANCES_CHRONO.map((x) => <Puce key={x.km} libelle={x.libelle} actif={r.chronoKm === x.km} onPress={() => maj(r.chronoKm === x.km ? { chronoKm: null, chronoMin: null } : { chronoKm: x.km })} />)}</Puces>
          {r.chronoKm !== null ? <ChampNombre libelle="Ton temps" unite="min" valeur={r.chronoMin} onValeur={(chronoMin) => maj({ chronoMin })} /> : null}
        </View>
      </>);
    case 'muscu':
      return page('Et la musculation ?', 'Pour choisir tes exercices et tes charges de départ.', (
        <View style={{ gap: 10 }}>{MUSCU.map((x) => <Choix key={x.cle} titre={x.titre} detail={x.detail} actif={r.muscu === x.cle} onPress={() => repondre({ muscu: x.cle })} />)}</View>
      ), siRepondu(r.muscu));
    case 'seances':
      return page('Combien de séances par semaine ?', 'Une séance, c\'est une course ou un renforcement. Compte ce que tu peux tenir, pas ton maximum.', (
        <View style={s.grille}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => <Pressable key={n} accessibilityRole="radio" accessibilityLabel={`${n} par semaine`} aria-checked={r.seances === n} onPress={() => repondre({ seances: n })} style={[s.nombre, r.seances === n && { backgroundColor: C.accent }]}><Text style={[s.nombreTexte, r.seances === n && { color: C.blanc }]}>{n}</Text></Pressable>)}
        </View>
      ), siRepondu(r.seances));
    case 'lieu':
      return page("Tu t'entraînes où ?", 'Pour le renforcement. La course, c\'est dehors ou sur tapis.', (
        <View style={{ gap: 10 }}>
          <Choix titre="En salle" detail="Barres, haltères et machines" actif={r.lieu === 'Salle complète'} onPress={() => repondre({ lieu: 'Salle complète' })} />
          <Choix titre="À la maison" detail="Avec ce que tu as, même rien" actif={r.lieu === 'Maison'} onPress={() => repondre({ lieu: 'Maison' })} />
        </View>
      ), siRepondu(r.lieu));
    case 'materiel':
      return page('Tu as quoi à la maison ?', 'Coche tout ce que tu as. Sans matériel, tes séances se font au poids du corps.', (
        <Puces>{MATERIEL.map((x) => <Puce key={x} libelle={x} actif={r.materiel.includes(x)} onPress={() => maj({ materiel: basculer(r.materiel, x) })} />)}</Puces>
      ), r.materiel.length ? 'Continuer' : 'Je n\'ai rien, continuer');
    case 'sante':
      return page('Ton accord, avant de parler de toi', undefined, <>
        <Texte>Les prochaines questions touchent à ta santé : ton poids, ta taille, ton âge, ton sexe et tes zones sensibles.</Texte>
        <Texte>Ensuite, chaque matin, l'app te demandera ton sommeil, tes courbatures, tes douleurs et ton stress.</Texte>
        <Texte>Tout cela sert à calculer tes séances, tes repas et ton feu du jour. Rien n'est vendu, et tu peux tout effacer quand tu veux.</Texte>
        <Case libelle="J'accepte que Coach Hybride utilise ces données de santé pour adapter mon plan." coche={r.consentement} onPress={() => maj(r.consentement ? SANS_ACCORD : { consentement: true })} />
        <Lien titre="Lire la politique de confidentialité" onPress={() => setPolitique(true)} />
        {politique ? <Politique fermer={() => setPolitique(false)} /> : null}
      </>);
    case 'corps':
      return page('Parle-nous de toi', 'Pour calculer tes charges et tes repas.', <>
        <TextInput style={s.champ} accessibilityLabel="Ton prénom" placeholder="Ton prénom" placeholderTextColor={C.discret} maxLength={40} value={r.prenom} onChangeText={(prenom) => maj({ prenom })} autoComplete="given-name" />
        <View style={{ flexDirection: 'row', gap: 8 }}>{(['Femme', 'Homme'] as const).map((x) => <Puce key={x} etire libelle={x} actif={r.sexe === x} onPress={() => maj({ sexe: x })} />)}</View>
        <View style={{ gap: 10 }}>
          <ChampNombre libelle="Âge" unite="ans" valeur={r.age} onValeur={(age) => maj({ age })} />
          <ChampNombre libelle="Taille" unite="cm" valeur={r.tailleCm} onValeur={(tailleCm) => maj({ tailleCm })} />
          <ChampNombre libelle="Poids" unite="kg" valeur={r.poidsKg} onValeur={(poidsKg) => maj({ poidsKg })} />
        </View>
      </>);
    case 'poids': {
      const corps = corpsDe(r);
      const [min, max] = corps ? limitesPoidsCible(corps) : [0, 0];
      return page('Ton poids et tes points fragiles', undefined, <>
        <Text style={s.question}>Tu vises un autre poids ?</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Puce etire libelle="Non, je le garde" actif={r.butPoids === 'garder'} onPress={() => maj({ butPoids: 'garder' })} />
          <Puce etire libelle="Oui" actif={r.butPoids === 'changer'} onPress={() => maj({ butPoids: 'changer' })} />
        </View>
        {r.butPoids === 'changer' ? (
          <View style={{ gap: 8 }}>
            <ChampNombre libelle={`Poids visé (${r.poidsKg} kg aujourd'hui)`} unite="kg" valeur={r.poidsCibleKg} onValeur={(poidsCibleKg) => maj({ poidsCibleKg })} />
            <Discret>Pour ta taille, l'app accepte de {min} à {max} kg.</Discret>
          </View>
        ) : null}
        {corps && perteDeconseillee(corps) && r.enParallele.includes('Perte de gras') ? <Discret>Tu as choisi « Perte de gras » : tes repas ne seront pas réduits, ce serait risqué pour toi. Un médecin ou un diététicien peut t'accompagner.</Discret> : null}
        <View style={{ gap: 8 }}>
          <Text style={s.question}>Une zone sensible ?</Text>
          <Discret>Facultatif.</Discret>
          <Puces>{ZONES.map((x) => <Puce key={x} libelle={x} actif={r.zones.includes(x)} onPress={() => maj({ zones: basculer(r.zones, x) })} />)}</Puces>
        </View>
      </>);
    }
    case 'avatar':
      return page('Choisis ton avatar', "Il avance sur la route à chaque séance. Tu pourras tout personnaliser plus tard, dans « Moi ».", <>
        <View style={s.scene}><Avatar taille={230} /></View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {AVATARS_EXPRESS.map((a, i) => {
            const actif = JSON.stringify(a) === JSON.stringify(etat.avatar);
            return (
              <Pressable key={i} accessibilityRole="radio" accessibilityLabel={`Avatar ${i + 1}`} aria-checked={actif} onPress={() => majAvatar(a)} style={[s.tuile, actif && { borderColor: C.accent }]}>
                <Silhouette avatar={a} pose={POSES.calme} taille={74} cadre="-105 -362 210 210" />
              </Pressable>
            );
          })}
        </View>
        <Bouton titre="Un autre au hasard" variante="contour" onPress={() => majAvatar(avatarAuHasard(0))} />
      </>, 'Voir mon plan');
  }
}

/** Le premier écran : ce que fait l'app, avec l'avatar qui court. */
function Promesse({ commencer, connexion }: { commencer: () => void; connexion?: () => void }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.papier }}>
      <View style={{ flex: 1, minHeight: 200, marginBottom: -28 }}><DecorCourse /></View>
      <View style={[s.feuille, { paddingBottom: Math.max(20, bottom + 10) }]}>
        <Titre taille={38}>Ton plan course + muscu, adapté chaque matin à ta forme</Titre>
        <Texte>Réponds à quelques questions, en deux minutes environ. Ta première semaine est prête juste après.</Texte>
        <Bouton titre="Créer mon plan" onPress={commencer} />
        {connexion ? <Lien titre="J'ai déjà un compte" onPress={connexion} /> : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  feuille: { backgroundColor: C.papier, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 26, gap: 14 },
  champ: { minHeight: 58, borderRadius: 18, backgroundColor: C.craie, color: C.nuit, fontSize: 17, fontFamily: P.demi, paddingHorizontal: 20 },
  question: { color: C.nuit, fontSize: 18, lineHeight: 24, fontFamily: P.gras },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  moitie: { flexBasis: '45%', flexGrow: 1 },
  nombre: { width: 66, height: 66, borderRadius: 20, backgroundColor: C.craie, alignItems: 'center', justifyContent: 'center' },
  nombreTexte: { color: C.nuit, fontFamily: P.noir, fontSize: 34, lineHeight: 38 },
  scene: { alignItems: 'center', backgroundColor: C.craie, borderRadius: 24, paddingTop: 10 },
  tuile: { flex: 1, alignItems: 'center', borderRadius: 20, borderWidth: 3, borderColor: C.craie, backgroundColor: C.craie, paddingTop: 6, overflow: 'hidden' },
});
