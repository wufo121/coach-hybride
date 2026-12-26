import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Bandeau, Bouton, Discret, Lien, Puce, Puces, Texte, Titre } from '@/components/ui';
import { SymboleEffort } from '@/components/ui/SymboleEffort';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { adapterSeance, ajusterSeance, casesAvantRavito, caseSommet, PAYSAGES, paysageDeLaSemaine, DUREES_PAUSE, pluriel, RAISONS, SEANCES, semaineDeLaCase, type IdSeance, type Raison, type Seance } from '@/core';
import { CheckIn } from '@/features/checkin/CheckIn';
import { EnvoyerMontre } from '@/features/montre/EnvoyerMontre';
import { useApp } from '@/state/store';

/** « 45 min, 8,2 km, 400 m de dénivelé » : ce qu'il faut savoir avant de partir. */
const details = (x: Seance) => [`${x.dureeMin} min`, x.km ? `${String(x.km).replace('.', ',')} km` : '', x.denivele ? `${x.denivele} m de dénivelé` : ''].filter(Boolean).join(', ');

type Vue = 'seance' | 'empeche' | 'bilan';

/** La feuille du bas : ce qu'il y a à faire maintenant, et une seule action principale. */
export function Feuille() {
  const app = useApp();
  const { etat, feu, etape } = app;
  const [vue, setVue] = useState<Vue>('seance');
  if (app.enPause) return <EnPause />;
  if (!feu || !etape) return <CheckIn />;
  if (vue === 'empeche' && app.seanceDuJour && !etat.repos) return <JeNePeuxPas fermer={() => setVue('seance')} />;
  if (vue === 'bilan' && app.bilan) return <Bilan fermer={() => setVue('seance')} />;

  const semaine = semaineDeLaCase(etat.caseActuelle, app.casesParSemaine);
  const monde = PAYSAGES[paysageDeLaSemaine(semaine, app.casesParSemaine, caseSommet(etat.objectifs))].toLowerCase();
  const avant = casesAvantRavito(etat.caseActuelle, app.casesParSemaine);
  // Entre deux semaines (la suivante ouvre lundi), l'avatar est au ravito.
  const auRavito = !!app.blocage && avant === app.casesParSemaine && etat.caseActuelle > 0;
  return (
    <View style={{ gap: 14 }}>
      <Bandeau gauche={`Semaine ${semaine + 1}, ${monde}`} droite={auRavito ? 'Au ravito' : avant === 1 ? 'Ravito juste après' : `Ravito dans ${pluriel(avant, 'case')}`} />
      {app.seanceDuJour && !etat.repos ? <SeanceDuJour empeche={() => setVue('empeche')} /> : <PasDeSeance />}
      {app.bilan ? <Lien titre="Voir le bilan de la semaine" onPress={() => setVue('bilan')} /> : null}
      {app.modeDev ? <Lien titre="Démo : passer au jour suivant" onPress={app.jourSuivant} /> : null}
    </View>
  );
}

/** La séance prête à lancer, adaptée au feu. Dans une case double, on peut commencer par l'autre effort. */
function SeanceDuJour({ empeche }: { empeche: () => void }) {
  const app = useApp();
  const { etat, feu, restants } = app;
  const [montre, setMontre] = useState(false);
  const seance = app.seanceDuJour!;
  const enCours = etat.effortsCase.length > 0;
  const autre = restants[1] ? versionDuJour(app, restants[1]) : null;
  const pourquoi = app.adaptee && app.seancePrevue
    ? `${feu!.cle} : elle remplace « ${app.seancePrevue.nom} ». Tu récupères, tu progresses.`
    : enCours ? 'Encore un effort et la case est finie. Maintenant ou plus tard, c\'est toi qui vois.'
    : feu!.niveau === 'vert' ? null // le jeton du haut le dit déjà
    : `${feu!.cle} : la séance prévue est déjà légère, on la garde.`;

  return (
    <>
      <View style={{ gap: 5 }}>
        <View style={s.titre}>
          <Text accessibilityLabel={`Case ${etat.caseActuelle + 1}`} style={s.dossard}>{etat.caseActuelle + 1}</Text>
          <View style={{ flex: 1, gap: 3 }}>
            <Titre taille={27}>{seance.nom}</Titre>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <SymboleEffort type={seance.type} taille={14} />
              <Texte style={{ fontFamily: P.gras, flex: 1 }}>{details(seance)}</Texte>
            </View>
          </View>
        </View>
        {pourquoi ? <Texte>{pourquoi}</Texte> : null}
        {app.enReprise ? <Discret>Semaine de reprise : séances à 70 % (encore {pluriel(etat.suivi.reprise, 'jour')}).</Discret> : null}
      </View>
      <Bouton titre="C'est parti" onPress={() => app.demarrerSeance()} />
      {autre ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Commencer plutôt par ${autre.nom}, ${details(autre)}`} onPress={() => app.demarrerSeance(restants[1])} style={({ pressed }) => [s.autre, pressed && { opacity: 0.7 }]}>
          <SymboleEffort type={autre.type} taille={16} />
          <View style={{ flex: 1 }}>
            <Text style={s.autreNom}>{autre.nom}</Text>
            <Discret>Ensuite, {autre.dureeMin} min</Discret>
          </View>
          <Text style={s.autreAction}>Faire d'abord</Text>
        </Pressable>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Bouton titre="Je ne peux pas" variante="contour" onPress={empeche} /></View>
        <View style={{ flex: 1 }}><Bouton titre="Vers ma montre" variante="contour" onPress={() => setMontre(true)} /></View>
      </View>
      {montre ? <EnvoyerMontre id={seance.id} format={app.enReprise ? 'reprise' : 'normal'} fermer={() => setMontre(false)} /> : null}
    </>
  );
}

/** Un effort tel qu'il sera fait aujourd'hui (comme demarrerSeance dans le store). */
const versionDuJour = (app: ReturnType<typeof useApp>, id: IdSeance) =>
  ajusterSeance((app.feu && adapterSeance(id, app.feu.niveau)) || SEANCES[id], app.enReprise ? 'reprise' : 'normal');

/** Rien à lancer : journée finie, semaine bouclée, feu rouge ou pas envie. */
function PasDeSeance() {
  const app = useApp();
  const { etat, feuRouge, blocage } = app;
  const fait = etat.faitsAujourdhui.length > 0;
  const recupFaite = etat.recupDuJour;
  const [titre, texte] = blocage
    ? fait ? ['Belle journée', blocage] : ['Bien arrivé au ravito', blocage]
    : recupFaite ? ['Récup faite', 'Ta journée est validée. Ta case t\'attend, reviens en forme.']
    : feuRouge ? etat.repos && feuRouge.recup
      ? ['Repos complet', 'C\'est noté. Ta case t\'attend, et la récup reste possible si tu changes d\'avis.']
      : ['On ne force pas', feuRouge.texte]
    : ['Pause aujourd\'hui', 'Pas envie, c\'est noté, aucune pression. Ta case t\'attend.'];
  const choixRouge = !!feuRouge && !fait && !recupFaite && !blocage;

  return (
    <>
      <View style={{ gap: 6 }}>
        <Titre taille={30}>{titre}</Titre>
        <Texte>{texte}</Texte>
      </View>
      {choixRouge && feuRouge?.recup ? <Bouton titre="Faire la récup, 20 min" onPress={app.faireRecup} /> : null}
      {choixRouge && !etat.repos ? <Bouton titre="Repos complet" variante="contour" onPress={app.pasEnvie} /> : null}
      {etat.repos && app.seanceDuJour ? <Bouton titre="Finalement, je m'entraîne" onPress={app.basculerRepos} /> : null}
      {choixRouge && app.peutSauter ? <Lien titre="Sauter cette case, sans points" onPress={app.sauterCase} /> : null}
    </>
  );
}

/** « Je ne peux pas » : la raison, puis ce que l'app propose pour elle. */
function JeNePeuxPas({ fermer }: { fermer: () => void }) {
  const app = useApp();
  const [raison, setRaison] = useState<Raison | null>(null);
  const courte = app.restants[0] ? ajusterSeance(SEANCES[app.restants[0]], 'courte') : null;
  const choix = RAISONS.find((r) => r.cle === raison);
  const puis = (action: () => void) => () => { fermer(); action(); };
  return (
    <View style={{ gap: 14 }}>
      <Bandeau gauche={`Case ${app.etat.caseActuelle + 1}`} droite="Je ne peux pas" />
      <Titre taille={28}>Qu'est-ce qui se passe ?</Titre>
      <Puces>
        {RAISONS.map((r) => <Puce key={r.cle} libelle={r.libelle} actif={raison === r.cle} onPress={() => setRaison(r.cle)} />)}
      </Puces>
      {choix ? <Texte>{choix.reponse}</Texte> : null}
      {(raison === 'temps' || raison === 'voyage') && courte ? <Bouton titre={`Version courte, ${courte.dureeMin} min`} onPress={puis(() => app.demarrerSeance(app.restants[0], true))} /> : null}
      {raison === 'fatigue' ? <Bouton titre="Faire la récup, 20 min" onPress={puis(app.faireRecup)} /> : null}
      {raison === 'malade' || raison === 'blesse' || raison === 'voyage' ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {DUREES_PAUSE.map((j) => <View key={j} style={{ flex: 1 }}><Bouton titre={`Pause ${j} j`} variante="contour" onPress={puis(() => app.mettreEnPause(j))} /></View>)}
        </View>
      ) : null}
      {raison === 'envie' ? <Bouton titre="Ok, à plus tard" onPress={puis(app.pasEnvie)} /> : null}
      {raison && app.peutSauter ? (
        <Lien titre="Sauter cette case, sans points" onPress={puis(app.sauterCase)} />
      ) : null}
      <Bouton titre="Retour" variante="contour" onPress={fermer} />
    </View>
  );
}

/** Le bilan des semaines passées : il propose, il n'impose jamais. */
function Bilan({ fermer }: { fermer: () => void }) {
  const app = useApp();
  const jours = app.bilan!.proposerJours;
  return (
    <View style={{ gap: 14 }}>
      <Bandeau gauche="Bilan" />
      <Titre taille={28}>Bilan de la semaine</Titre>
      {app.bilan!.messages.map((m) => <Texte key={m}>{m}</Texte>)}
      {jours ? <Bouton titre={`Passer à ${pluriel(jours, 'jour')}`} onPress={() => { fermer(); app.accepterBilan(jours); }} /> : null}
      <Bouton titre={jours ? 'Non, je garde mon plan' : 'Compris'} variante="contour" onPress={() => { fermer(); app.ignorerBilan(); }} />
    </View>
  );
}

/** Le plan est en pause : rien à faire, sauf reprendre quand on se sent prêt. */
function EnPause() {
  const app = useApp();
  return (
    <View style={{ gap: 14 }}>
      <Bandeau gauche="Plan en pause" droite={`Encore ${pluriel(app.etat.suivi.pause, 'jour')}`} />
      <View style={{ gap: 6 }}>
        <Titre taille={30}>Ta place est gardée</Titre>
        <Texte>Repose-toi. Ta série et ta semaine sont gelées : tu ne perds rien. Au retour, une semaine de reprise à 70 %.</Texte>
      </View>
      <Bouton titre="Je reprends le plan" onPress={app.reprendre} />
      {app.modeDev ? <Lien titre="Démo : passer au jour suivant" onPress={app.jourSuivant} /> : null}
    </View>
  );
}

const s = StyleSheet.create({
  titre: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  dossard: { color: C.accent, fontFamily: P.noir, fontSize: 92, lineHeight: 84 },
  autre: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, backgroundColor: C.craie, borderRadius: 17, paddingHorizontal: 14, paddingVertical: 8 },
  autreNom: { color: C.nuit, fontFamily: P.gras, fontSize: 16, lineHeight: 21 },
  autreAction: { color: C.nuit, fontFamily: P.gras, fontSize: 14 },
});
