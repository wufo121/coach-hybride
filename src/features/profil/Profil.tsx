import { useState } from 'react';
import { View } from 'react-native';

import { apiDisponible } from '@/api/client';
import { Bloc, Bouton, Compteur, Discret, Ecran, Puce, Puces, Section, Texte, Titre } from '@/components/ui';
import { Tuiles } from '@/components/ui/Tuiles';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { borner, denivelesTrail, estCourseTrail, joursAvantCourse, LIEUX, MATERIEL, MUSCU, type Niveau, repereDenivele } from '@/core';
import { Connexion } from '@/features/compte/Connexion';
import { ZONES } from '@/features/demarrage/Demarrage';
import { useApp } from '@/state/store';

const basculer = (liste: string[], x: string) => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x]);

/** Page Profil (onglet Moi) : réglages, matériel, compte, suppression des données. */
export function Profil() {
  const app = useApp();
  const { etat, majProfil } = app;
  const p = etat.profil!;
  const [confirmer, setConfirmer] = useState(false);
  // Un compte créé avant la question du dénivelé peut le donner ici.
  const course = estCourseTrail(p.course) ? p.course : null;
  const changerDenivele = (sens: 1 | -1) => {
    if (!course) return;
    const max = denivelesTrail(course.km).at(-1) ?? 0;
    const denivele = course.denivele === undefined ? repereDenivele(course.km) : Math.min(max, Math.max(0, course.denivele + sens * 100));
    majProfil({ course: { ...course, denivele } });
  };

  const km = p.niveau?.kmSemaine ?? 20;
  const majNiveau = (n: Partial<Niveau>) => majProfil({
    niveau: { kmSemaine: km, muscu: 'Un peu', ...p.niveau, ...n, ...(n.kmSemaine === undefined ? null : { depuis: etat.suivi.semaine }) },
  });

  return (
    <Ecran>
      <View>
        <Discret>{p.age} ans · {p.tailleCm} cm</Discret>
        <Titre taille={44}>{p.prenom}</Titre>
      </View>

      <Bloc>
        {p.course ? (
          <>
            <Discret>{p.course.type}{p.course.km ? ` · ${p.course.km} km` : ''}{p.course.denivele ? ` · D+ ${p.course.denivele} m` : ''} · {new Date(`${p.course.date}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</Discret>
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
        {course ? <Compteur libelle="Dénivelé de la course" valeur={course.denivele === undefined ? 'à régler' : `${course.denivele} m`} onMoins={() => changerDenivele(-1)} onPlus={() => changerDenivele(1)} /> : null}
        <Compteur libelle="Poids" valeur={`${p.poidsKg} kg`} onMoins={() => majProfil({ poidsKg: borner('poidsKg', p.poidsKg - 1) })} onPlus={() => majProfil({ poidsKg: borner('poidsKg', p.poidsKg + 1) })} />
        <Compteur libelle="Poids cible" valeur={`${p.poidsCibleKg} kg`} onMoins={() => majProfil({ poidsCibleKg: borner('poidsCibleKg', p.poidsCibleKg - 1) })} onPlus={() => majProfil({ poidsCibleKg: borner('poidsCibleKg', p.poidsCibleKg + 1) })} />
        <Compteur libelle="Séances par semaine" valeur={String(p.seancesParSemaine)} onMoins={() => majProfil({ seancesParSemaine: borner('seancesParSemaine', p.seancesParSemaine - 1) })} onPlus={() => majProfil({ seancesParSemaine: borner('seancesParSemaine', p.seancesParSemaine + 1) })} />
      </View>

      <Section>Niveau</Section>
      <Discret>Mets-le à jour si ton volume a changé : ton plan repart de là.</Discret>
      <Compteur libelle="Course par semaine" valeur={p.niveau ? `${p.niveau.kmSemaine} km` : 'à régler'} onMoins={() => majNiveau({ kmSemaine: Math.max(0, km - 5) })} onPlus={() => majNiveau({ kmSemaine: Math.min(150, p.niveau ? km + 5 : km) })} />
      <Discret>Musculation</Discret>
      <Puces>{MUSCU.map((x) => <Puce key={x} libelle={x} actif={p.niveau?.muscu === x} onPress={() => majNiveau({ muscu: x })} />)}</Puces>

      <Section>Matériel</Section>
      <Tuiles unique choix={LIEUX} choisis={[p.lieu]} onChoix={(lieu) => majProfil({ lieu })} />
      {p.lieu === 'Maison' ? <Tuiles choix={MATERIEL} choisis={p.materielMaison} onChoix={(x) => majProfil({ materielMaison: basculer(p.materielMaison, x) })} /> : null}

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
