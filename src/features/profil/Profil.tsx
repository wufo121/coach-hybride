import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { apiDisponible } from '@/api/client';
import { Bloc, Bouton, Compteur, Discret, Ecran, Puce, Puces, Section, Texte, Titre } from '@/components/ui';
import { ChampNombre } from '@/components/ui/Champs';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import {
  alertePoidsCible, allures, borner, chronoValide, DISTANCES_CHRONO, formaterAllure, joursAvantCourse, LIMITES, MATERIEL, MUSCU, NIVEAUX, VOLUME_DEBUTANT, VOLUMES, ZONES,
  type Niveau, type Profil as ProfilType,
} from '@/core';
import { Connexion } from '@/features/compte/Connexion';
import { Politique } from '@/features/confidentialite/Politique';
import { useApp } from '@/state/store';

const basculer = (liste: string[], x: string) => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x]);

/** Page Profil (onglet Moi) : réglages, matériel, compte, suppression des données. */
export function Profil() {
  const app = useApp();
  const { etat, majProfil } = app;
  const p = etat.profil!;
  const [confirmer, setConfirmer] = useState(false);
  const [politique, setPolitique] = useState(false);

  return (
    <Ecran>
      <View>
        <Discret>{p.age} ans · {p.tailleCm} cm</Discret>
        <Titre taille={44}>{p.prenom}</Titre>
      </View>

      <Bloc>
        {p.course ? (
          <>
            <Discret>{p.course.type}{p.course.km ? ` · ${p.course.km} km` : ''} · {new Date(`${p.course.date}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</Discret>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <Titre taille={30} style={{ flex: 1 }}>{p.course.nom}</Titre>
              <Titre taille={24}>J-{joursAvantCourse(p.course.date)}</Titre>
            </View>
          </>
        ) : <Titre taille={30}>Pas de course</Titre>}
        {p.enParallele.length ? <Discret>{p.enParallele.join(' · ')}</Discret> : null}
        <Discret>Poids {p.poidsKg} → {p.poidsCibleKg} kg</Discret>
      </Bloc>

      <View>
        <Compteur libelle="Séances par semaine" valeur={String(p.seancesParSemaine)} onMoins={() => majProfil({ seancesParSemaine: borner('seancesParSemaine', p.seancesParSemaine - 1) })} onPlus={() => majProfil({ seancesParSemaine: borner('seancesParSemaine', p.seancesParSemaine + 1) })} />
      </View>

      <Section>Toi</Section>
      <View style={{ gap: 10 }}>
        <Prenom key={p.prenom} />
        <View style={{ flexDirection: 'row', gap: 8 }}>{(['Femme', 'Homme'] as const).map((x) => <Puce key={x} etire libelle={x} actif={p.sexe === x} onPress={() => majProfil({ sexe: x })} />)}</View>
        <Mesure cle="age" libelle="Âge" unite="ans" />
        <Mesure cle="tailleCm" libelle="Taille" unite="cm" />
        <Mesure cle="poidsKg" libelle="Poids" unite="kg" />
        <Mesure cle="poidsCibleKg" libelle="Poids visé" unite="kg" />
      </View>

      <Section>Niveau</Section>
      <ReglageNiveau />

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
          <Discret>Un compte garde ta progression : tu la retrouves à chaque ouverture.</Discret>
          {etat.messageSync ? <Texte style={{ fontFamily: P.gras }}>⚠ {etat.messageSync}</Texte> : null}
          <Connexion creation />
        </>
      ) : (
        <Discret>Mode local : rien n'est sauvegardé quand tu fermes l'app. Lance le backend et renseigne EXPO_PUBLIC_API_URL dans .env pour créer un compte (voir ETAPES.md).</Discret>
      )}

      <Section>Confidentialité</Section>
      <Bouton titre="Politique de confidentialité" variante="contour" onPress={() => setPolitique(true)} />
      {politique ? <Politique fermer={() => setPolitique(false)} /> : null}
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

/** Le prénom : enregistré en quittant le champ, jamais vide. */
function Prenom() {
  const { etat, majProfil } = useApp();
  const actuel = etat.profil!.prenom;
  const [texte, setTexte] = useState(actuel);
  const [vide, setVide] = useState(false);
  const finir = () => {
    const t = texte.trim();
    setVide(!t);
    if (!t) setTexte(actuel);
    else if (t !== actuel) majProfil({ prenom: t });
  };
  return (
    <>
      <TextInput style={s.champ} accessibilityLabel="Ton prénom" maxLength={40} value={texte} onChangeText={(t) => { setTexte(t); setVide(false); }} onBlur={finir} onSubmitEditing={finir} autoComplete="given-name" />
      {vide ? <Texte>Le prénom ne peut pas être vide, on garde « {actuel} ».</Texte> : null}
    </>
  );
}

type CleMesure = 'age' | 'tailleCm' | 'poidsKg' | 'poidsCibleKg';
/** Un nombre du profil, à taper. Il est enregistré en quittant le champ ; une valeur refusée est expliquée, et l'ancienne revient. */
function Mesure({ cle, libelle, unite }: { cle: CleMesure; libelle: string; unite: string }) {
  const { etat, majProfil } = useApp();
  const p = etat.profil!;
  const [saisie, setSaisie] = useState<{ v: number | null } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const finir = () => {
    if (!saisie) return;
    const { v } = saisie;
    const [min, max] = LIMITES[cle];
    setSaisie(null);
    if (v === null || v === p[cle]) return setMessage(null);
    if (v < min || v > max) return setMessage(`${libelle} : entre ${min} et ${max} ${unite}. On garde ${p[cle]}.`);
    const alerte = cle === 'poidsCibleKg' ? alertePoidsCible(p, v) : null;
    setMessage(alerte);
    if (!alerte) majProfil({ [cle]: v } as Partial<ProfilType>);
  };
  return (
    <>
      <ChampNombre libelle={libelle} unite={unite} valeur={saisie ? saisie.v : Math.round(p[cle])} onValeur={(v) => { setMessage(null); setSaisie({ v }); }} onFin={finir} />
      {message ? <Texte>{message}</Texte> : null}
    </>
  );
}

const NIVEAU_NEUTRE: Niveau = { course: 'Occasionnel', volumeKm: 17, chrono: null, muscu: 'Un peu' };

/** Course, volume, chrono et musculation : ils règlent les allures, la durée des courses et les charges. */
function ReglageNiveau() {
  const { etat, majProfil } = useApp();
  const n = etat.profil!.niveau;
  const [km, setKm] = useState<number | null>(n?.chrono?.km ?? null);
  const [min, setMin] = useState<number | null>(n?.chrono?.min ?? null);
  const [message, setMessage] = useState<string | null>(null);
  const changer = (partiel: Partial<Niveau>) => majProfil({ niveau: { ...(n ?? NIVEAU_NEUTRE), ...partiel } });
  const choisirCourse = (course: Niveau['course']) => {
    if (course !== 'Débutant') return changer({ course, volumeKm: n && n.course !== 'Débutant' ? n.volumeKm : NIVEAU_NEUTRE.volumeKm });
    setKm(null); setMin(null); setMessage(null);
    changer({ course, volumeKm: VOLUME_DEBUTANT, chrono: null });
  };
  const chrono = (k: number | null, m: number | null) => {
    if (k === null) { setMessage(null); return changer({ chrono: null }); }
    if (m === null) return;
    const ok = chronoValide({ km: k, min: m });
    setMessage(ok ? null : 'Ce temps ne colle pas avec la distance. Vérifie-le : il est en minutes.');
    if (ok) changer({ chrono: { km: k, min: m } });
  };
  return (
    <View style={{ gap: 12 }}>
      {n ? <Discret>Allure facile : environ {formaterAllure(allures(n).facile)} au kilomètre</Discret> : <Texte>Indique ton niveau : tes allures et tes charges s'adapteront.</Texte>}
      <Puces>{NIVEAUX.map((x) => <Puce key={x.cle} libelle={x.titre} actif={n?.course === x.cle} onPress={() => choisirCourse(x.cle)} />)}</Puces>
      {n && n.course !== 'Débutant' ? (
        <>
          <Texte style={{ fontFamily: P.gras }}>Tu cours par semaine</Texte>
          <Puces>{VOLUMES.map((x) => <Puce key={x.km} libelle={x.libelle} actif={n.volumeKm === x.km} onPress={() => changer({ volumeKm: x.km })} />)}</Puces>
          <Texte style={{ fontFamily: P.gras }}>Chrono récent (facultatif)</Texte>
          <Puces>{DISTANCES_CHRONO.map((x) => <Puce key={x.km} libelle={x.libelle} actif={km === x.km} onPress={() => { const k = km === x.km ? null : x.km; setKm(k); setMin(null); chrono(k, null); }} />)}</Puces>
          {km !== null ? <ChampNombre libelle="Ton temps" unite="min" valeur={min} onValeur={(v) => { setMessage(null); setMin(v); }} onFin={() => chrono(km, min)} /> : null}
          {message ? <Texte>{message}</Texte> : null}
        </>
      ) : null}
      {n ? (
        <>
          <Texte style={{ fontFamily: P.gras }}>Musculation</Texte>
          <Puces>{MUSCU.map((x) => <Puce key={x.cle} libelle={x.titre} actif={n.muscu === x.cle} onPress={() => changer({ muscu: x.cle })} />)}</Puces>
        </>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  champ: { minHeight: 58, borderRadius: 18, backgroundColor: C.craie, color: C.nuit, fontSize: 17, fontFamily: P.demi, paddingHorizontal: 20 },
});
