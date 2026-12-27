import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Bandeau, Bouton, Discret, Lien, Puce, Puces, Texte, Titre } from '@/components/ui';
import { SymboleEffort } from '@/components/ui/SymboleEffort';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { adapterSeance, ajusterSeance, avancer, auRavito, avantRavito, DUREES_PAUSE, pluriel, RAISONS, SEANCES, seancesPourAtteindre, texteReprise, type IdSeance, type Raison, type Seance } from '@/core';
import { CheckIn } from '@/features/checkin/CheckIn';
import { EnvoyerMontre } from '@/features/montre/EnvoyerMontre';
import { ProposerRappel } from '@/features/rappel/Rappel';
import { useApp } from '@/state/store';

import { Semaine } from './Semaine';

/** « 45 min, 8,2 km, 400 m de dénivelé » : ce qu'il faut savoir avant de partir. */
const details = (x: Seance) => [`${x.dureeMin} min`, x.km ? `${String(x.km).replace('.', ',')} km` : '', x.denivele ? `${x.denivele} m de dénivelé` : ''].filter(Boolean).join(', ');

type Vue = 'seance' | 'empeche' | 'bilan' | 'semaine' | 'checkin';

/** La feuille du bas : ce qu'il y a à faire maintenant, et une seule action principale. */
export function Feuille() {
  const app = useApp();
  const { etat, feu, etape, semaine } = app;
  const [vue, setVue] = useState<Vue>('seance');
  // Une séance est déjà faite aujourd'hui : la suivante attend demain, sauf si on la demande.
  const [encore, setEncore] = useState(-1);
  const faites = etat.faitsAujourdhui.length;
  if (vue === 'semaine') return <Semaine fermer={() => setVue('seance')} />;
  if (app.enPause) return <EnPause />;
  if (app.premierJour && vue !== 'checkin') return <PremierJour adapter={() => setVue('checkin')} />;
  if (!feu || !etape) return <CheckIn />;
  if (vue === 'empeche' && app.seanceDuJour && !etat.repos) return <JeNePeuxPas fermer={() => setVue('seance')} />;
  if (vue === 'bilan' && app.bilan) return <Bilan fermer={() => setVue('seance')} />;

  const montrerSeance = app.seanceDuJour && !etat.repos && (faites === 0 || encore === faites);
  const seances = seancesPourAtteindre(avantRavito(etat.bornes), app.effortsParSemaine);
  return (
    <View style={{ gap: 14 }}>
      <Bandeau gauche={`Borne ${Math.round(etat.bornes)}`} droite={auRavito(etat.bornes) ? 'Au ravito' : seances === 1 ? 'Ravito juste après' : `Ravito dans ${pluriel(seances, 'séance')}`} />
      {montrerSeance ? <SeanceDuJour empeche={() => setVue('empeche')} /> : <PasDeSeance encore={() => setEncore(faites)} />}
      <ProposerRappel />
      {semaine ? <Lien titre={`Ma semaine : ${pluriel(semaine.faites, 'séance')} sur ${semaine.total}`} onPress={() => setVue('semaine')} /> : null}
      {app.bilan ? <Lien titre="Voir le bilan de la semaine" onPress={() => setVue('bilan')} /> : null}
      {app.modeDev ? <Lien titre="Démo : passer au jour suivant" onPress={app.jourSuivant} /> : null}
    </View>
  );
}

/** Le premier jour : la séance d'abord, les questions ensuite. Et une petite victoire possible tout de suite. */
function PremierJour({ adapter }: { adapter: () => void }) {
  const app = useApp();
  const premiere = app.restants[0] ? versionDuJour(app, app.restants[0]) : null;
  return (
    <View style={{ gap: 14 }}>
      <Bandeau gauche="Ta première séance" droite={app.semaine ? `1 sur ${app.semaine.total} cette semaine` : undefined} />
      {premiere ? (
        <View style={{ gap: 5 }}>
          <Titre taille={28}>{premiere.nom}</Titre>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
            <SymboleEffort type={premiere.type} taille={14} />
            <Texte style={{ fontFamily: P.gras, flex: 1 }}>{details(premiere)}</Texte>
          </View>
          <Texte>4 questions pour l'adapter à ta forme du jour, et c'est parti.</Texte>
        </View>
      ) : null}
      <Bouton titre="L'adapter à ma forme" onPress={adapter} />
      <Bouton titre="Juste essayer : séance découverte, 10 min" variante="contour" onPress={app.demarrerDecouverte} />
      <Discret style={{ textAlign: 'center' }}>La découverte se fait chez toi, sans matériel, et mène à ton premier ravito. Si tu as mal quelque part, réponds d'abord aux questions.</Discret>
    </View>
  );
}

/** La séance prête à lancer, adaptée au feu. */
function SeanceDuJour({ empeche }: { empeche: () => void }) {
  const app = useApp();
  const { etat, feu } = app;
  const [montre, setMontre] = useState(false);
  const seance = app.seanceDuJour!;
  const gain = Math.round(avancer(etat.bornes, app.effortsParSemaine)) - Math.round(etat.bornes);
  const pourquoi = app.palier && app.douleur ? texteReprise(app.douleur) : app.adaptee && app.seancePrevue
    ? `${feu!.cle} : cette séance remplace « ${app.seancePrevue.nom} ». Tu récupères, tu progresses.`
    : etat.faitsAujourdhui.length ? 'Ta deuxième séance du jour. Garde-la pour demain si tu sens la fatigue.'
    : feu!.niveau === 'vert' ? null // le jeton du haut le dit déjà
    : `${feu!.cle} : la séance prévue est déjà légère, on la garde.`;

  return (
    <>
      <View style={{ gap: 5 }}>
        <View style={s.titre}>
          <View accessible accessibilityLabel={`Cette séance vaut ${pluriel(gain, 'borne')}`} style={{ alignItems: 'center' }}>
            <Text style={s.gain}>+{gain}</Text>
            <Discret>bornes</Discret>
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Titre taille={27}>{seance.nom}</Titre>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <SymboleEffort type={seance.type} taille={14} />
              <Texte style={{ fontFamily: P.gras, flex: 1 }}>{details(seance)}</Texte>
            </View>
          </View>
        </View>
        {pourquoi ? <Texte>{pourquoi}</Texte> : null}
        {app.enReprise ? <Discret>Reprise en douceur : séances à 70 % (encore {pluriel(etat.suivi.reprise, 'jour')}).</Discret> : null}
      </View>
      <Bouton titre="C'est parti" onPress={() => app.demarrerSeance()} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Bouton titre="Je ne peux pas" variante="contour" onPress={empeche} /></View>
        <View style={{ flex: 1 }}><Bouton titre="Vers ma montre" variante="contour" onPress={() => setMontre(true)} /></View>
      </View>
      {montre ? <EnvoyerMontre id={seance.id} format={app.formatDuJour} fermer={() => setMontre(false)} /> : null}
    </>
  );
}

/** Un effort tel qu'il sera fait aujourd'hui (comme demarrerSeance dans le store). */
const versionDuJour = (app: ReturnType<typeof useApp>, id: IdSeance) =>
  ajusterSeance((app.feu && adapterSeance(id, app.feu.niveau, app.palier)) || SEANCES[id], app.formatDuJour);

/** Rien à lancer : journée finie, semaine bouclée, feu rouge ou pas envie. */
function PasDeSeance({ encore }: { encore: () => void }) {
  const app = useApp();
  const { etat, feuRouge, blocage } = app;
  // Pour demain : la séance prévue, pas la version adaptée au feu d'aujourd'hui.
  const suivante = app.restants[0] ? SEANCES[app.restants[0]] : null;
  const fait = etat.faitsAujourdhui.length > 0;
  const recupFaite = etat.recupDuJour;
  const [titre, texte] = blocage
    ? fait ? ['Belle journée', blocage] : ['Semaine bouclée', blocage]
    : recupFaite ? ['Récup faite', 'Ta journée est validée et tu as avancé. La séance prévue t\'attend, reviens en forme.']
    : fait && !etat.repos && !feuRouge ? ['Séance faite, belle journée', suivante ? `La prochaine : ${suivante.nom}, ${suivante.dureeMin} min. Demain, ou quand tu veux cette semaine.` : 'La suite demain.']
    : feuRouge ? etat.repos
      ? ['Repos complet, c\'est noté', `Ta journée est validée, ta série continue et la séance t'attend.${feuRouge.recup ? ' La récup reste possible si tu changes d\'avis.' : ' Demain matin, on te redemande des nouvelles.'}`]
      : ['On ne force pas', feuRouge.texte]
    : ['Pause aujourd\'hui', 'Pas envie, c\'est noté, aucune pression. La route t\'attend.'];
  const choixRouge = !!feuRouge && !fait && !recupFaite && !blocage;

  return (
    <>
      <View style={{ gap: 6 }}>
        <Titre taille={30}>{titre}</Titre>
        <Texte>{texte}</Texte>
      </View>
      {choixRouge && feuRouge?.recup ? <Bouton titre="Faire la récup, 20 min" onPress={app.faireRecup} /> : null}
      {choixRouge && !etat.repos ? <Bouton titre="Repos complet" variante="contour" onPress={app.pasEnvie} /> : null}
      {etat.repos && feuRouge ? <Lien titre="Annuler le repos" onPress={app.basculerRepos} /> : null}
      {fait && !etat.repos && app.seanceDuJour ? <Lien titre="Enchaîner la suivante aujourd'hui" onPress={encore} /> : null}
      {etat.repos && app.seanceDuJour ? <Bouton titre="Finalement, je m'entraîne" onPress={app.basculerRepos} /> : null}
      {choixRouge && app.peutSauter ? <Lien titre="Sauter cette séance, sans avancer" onPress={app.sauterSeance} /> : null}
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
      <Bandeau gauche="Séance du jour" droite="Je ne peux pas" />
      <Titre taille={28}>Qu'est-ce qui se passe ?</Titre>
      <Puces>
        {RAISONS.map((r) => <Puce key={r.cle} libelle={r.libelle} actif={raison === r.cle} onPress={() => setRaison(r.cle)} />)}
      </Puces>
      {choix ? <Texte>{choix.reponse}</Texte> : null}
      {(raison === 'temps' || raison === 'voyage') && courte ? <Bouton titre={`Version courte, ${courte.dureeMin} min`} onPress={puis(() => app.demarrerSeance(app.restants[0], true))} /> : null}
      {raison === 'fatigue' && !app.etat.recupDuJour ? <Bouton titre="Faire la récup, 20 min" onPress={puis(app.faireRecup)} /> : null}
      {raison === 'malade' || raison === 'blesse' || raison === 'voyage' ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {DUREES_PAUSE.map((j) => <View key={j} style={{ flex: 1 }}><Bouton titre={`Pause ${j} j`} variante="contour" onPress={puis(() => app.mettreEnPause(j))} /></View>)}
        </View>
      ) : null}
      {raison === 'envie' ? <Bouton titre="Ok, à plus tard" onPress={puis(app.pasEnvie)} /> : null}
      {raison && app.peutSauter ? (
        <Lien titre="Sauter cette séance, sans avancer" onPress={puis(app.sauterSeance)} />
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
      {jours ? <Bouton titre={`Passer à ${pluriel(jours, 'séance')} par semaine`} onPress={() => { fermer(); app.accepterBilan(jours); }} /> : null}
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
  gain: { color: C.accent, fontFamily: P.noir, fontSize: 64, lineHeight: 60 },
});
