import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bloc, Bouton, Discret, HAUT_WEB, Texte } from '@/components/ui';
import { KiloDit } from '@/components/ui/Kilo';
import { C } from '@/constants/couleurs';
import { BottomTabInset } from '@/constants/theme';
import { ajusterSeance, DUREES_PAUSE, pluriel, prochainObjectif, RAISONS, SEANCES, semaineDeLaCase, type IdSeance, type NiveauFeu, type Raison } from '@/core';
import { CheckIn } from '@/features/checkin/CheckIn';
import { EnvoyerMontre } from '@/features/montre/EnvoyerMontre';
import { useApp } from '@/state/store';

const COULEUR: Record<NiveauFeu, string> = { vert: C.vert, orange: C.orange, rouge: C.rouge };

/** L'écran du jour : le feu, la phrase de Kilo, la séance, et la suite. */
export function Aujourdhui() {
  const app = useApp();
  const { etat, feu, seanceDuJour, seancePrevue, adaptee, etape, restants, blocage } = app;
  const [raison, setRaison] = useState<Raison | null>(null);
  const [nePeutPas, setNePeutPas] = useState(false);
  const [montre, setMontre] = useState(false);
  if (app.enPause) return <EnPause />;
  if (!feu || !etat.profil || !etape) return <CheckIn />;

  const fait = etat.faitsAujourdhui.length > 0;
  const double = etape.efforts.length > 1;
  const objectif = prochainObjectif(etat.objectifs, etat.caseActuelle);
  const semaine = semaineDeLaCase(etat.caseActuelle, app.casesParSemaine);
  const caseDansSemaine = etat.caseActuelle - semaine * app.casesParSemaine + 1;
  const phrase = blocage
    ? fait ? "Beau travail aujourd'hui. Mange bien et dors : la suite demain." : "Semaine bouclée ! Profite du repos, tu l'as mérité."
    : fait && seanceDuJour
      ? `Encore un effort et la case est finie : ${seanceDuJour.nom}. Maintenant ou plus tard, c'est toi qui vois.`
    : app.feuRouge
      ? app.feuRouge.texte
    : etat.recupDuJour
      ? 'Récup faite, journée validée. Ta case t\'attend, reviens en forme.'
    : etat.repos
      ? 'Pas envie aujourd\'hui, c\'est noté, aucune pression. Ta case t\'attend sur la carte.'
      : adaptee && seancePrevue && seanceDuJour
        ? `${feu.cle} : on remplace « ${seancePrevue.nom} » par « ${seanceDuJour.nom} ». Tu récupères, tu progresses.`
        : feu.niveau === 'vert' ? 'Feu vert : séance prévue, sans retenue.' : `${feu.cle} : la séance prévue est déjà légère, on la garde.`;

  // L'effort tel qu'il sera fait : adapté au feu pour le prochain, allégé pendant la reprise.
  const version = (id: IdSeance) => (id === restants[0] && seanceDuJour ? seanceDuJour : ajusterSeance(SEANCES[id], app.enReprise ? 'reprise' : 'normal'));
  const peutLancer = !!seanceDuJour && !etat.repos;

  return (
    <View style={{ flex: 1, backgroundColor: C.encre }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: COULEUR[feu.niveau] }}>
        <View style={s.bandeau}>
          <View style={s.rang}>
            <Text style={s.bandeauPetit}>{objectif ? `★ ${objectif.libelle} · ${pluriel(objectif.caseCible - etat.caseActuelle, 'case')}` : 'Feu du jour'}</Text>
            <Text style={s.bandeauPetit}>{pluriel(etat.suivi.serieJours, 'jour')} de suite</Text>
          </View>
          <Text style={s.feu}>{feu.niveau.toUpperCase()}</Text>
          <Text style={s.raison}>{feu.raison}</Text>
        </View>
      </SafeAreaView>
      <ScrollView contentContainerStyle={s.contenu}>
        <KiloDit texte={phrase} dort={feu.niveau === 'rouge' || etat.repos || !!blocage} />

        {/* Le bilan des semaines passées : il propose, il n'impose jamais. */}
        {app.bilan ? (
          <Bloc fond={C.encre2} style={{ gap: 10, borderWidth: 2, borderColor: C.objectif }}>
            <Texte style={{ fontWeight: '800' }}>Bilan de la semaine</Texte>
            {app.bilan.messages.map((m) => <Discret key={m}>{m}</Discret>)}
            {app.bilan.proposerJours ? <Bouton titre={`Passer à ${app.bilan.proposerJours} jours par semaine`} onPress={() => app.accepterBilan(app.bilan!.proposerJours!)} /> : null}
            <Bouton titre={app.bilan.proposerJours ? 'Non, je garde mon plan' : 'Compris'} variante="contour" onPress={app.ignorerBilan} />
          </Bloc>
        ) : null}

        {app.enReprise ? <Discret>Semaine de reprise : séances à 70 % (encore {pluriel(etat.suivi.reprise, 'jour')}).</Discret> : null}

        {/* Feu rouge : la case attend. Récup proposée, sauf en cas de vraie douleur (repos complet). */}
        {app.feuRouge && !fait && !etat.recupDuJour ? (
          <View style={{ gap: 10 }}>
            {app.feuRouge.recup ? <Bouton titre="Faire la récup (20 min)" onPress={app.faireRecup} /> : null}
            {etat.repos ? null : <Bouton titre="Repos complet" variante="contour" onPress={app.pasEnvie} />}
            {app.peutSauter ? <Lien titre="Sauter cette case (0 point)" onPress={app.sauterCase} /> : null}
          </View>
        ) : null}

        {/* La case : 1 effort, ou 2 pour une case double. On touche un effort pour le lancer en premier. */}
        <View style={{ gap: 8 }}>
          <View style={s.rang}>
            <Texte style={{ fontWeight: '700' }}>Case {etat.caseActuelle + 1}{double ? ' · double' : ''}</Texte>
            <Discret>Semaine {semaine + 1} · {caseDansSemaine}/{app.casesParSemaine}</Discret>
          </View>
          {etape.efforts.map((id, i) => {
            const faitIci = !restants.includes(id);
            const seance = version(id);
            const lancer = !faitIci && peutLancer;
            return (
              <Pressable key={i} disabled={!lancer} onPress={() => app.demarrerSeance(id)} accessibilityRole="button" accessibilityLabel={`Lancer ${seance.nom}`} style={[s.effort, faitIci && s.effortFait]}>
                <Text style={[s.effortType, { backgroundColor: seance.type === 'course' ? C.accent : C.encre3 }]}>{seance.type === 'course' ? 'COURSE' : 'RENFO'}</Text>
                <View style={{ flex: 1 }}>
                  <Texte style={{ fontWeight: '600' }}>{seance.nom}</Texte>
                  {adaptee && id === restants[0] && seancePrevue ? <Discret style={{ textDecorationLine: 'line-through', fontSize: 12 }}>{seancePrevue.nom}</Discret> : null}
                </View>
                <Text style={s.effortEtat}>{faitIci ? '✓' : `${seance.dureeMin} min`}</Text>
              </Pressable>
            );
          })}
        </View>

        {etat.repos && seanceDuJour ? <Bouton titre="Finalement, je m'entraîne" variante="contour" onPress={app.basculerRepos} /> : null}
        {peutLancer ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Bouton titre="Démarrer" onPress={() => app.demarrerSeance()} /></View>
            <Pressable accessibilityRole="button" accessibilityLabel="Envoyer sur ma montre" onPress={() => setMontre(true)} style={s.montre}>
              <Text style={{ fontSize: 24 }}>⌚</Text>
            </Pressable>
          </View>
        ) : null}
        {!seanceDuJour && blocage && !fait ? <Discret>{blocage}</Discret> : null}
        {peutLancer && nePeutPas ? <JeNePeuxPas raison={raison} choisir={setRaison} fermer={() => { setNePeutPas(false); setRaison(null); }} /> : null}

        <View style={s.liens}>
          {peutLancer && !nePeutPas ? <Lien titre="Je ne peux pas" onPress={() => setNePeutPas(true)} /> : null}
          <Lien titre="Refaire le check-in" onPress={app.refaireCheckIn} />
        </View>
        {app.modeDev ? <Lien titre="Démo : passer au jour suivant" onPress={app.jourSuivant} /> : null}
      </ScrollView>
      {montre && seanceDuJour ? <EnvoyerMontre id={seanceDuJour.id} format={app.enReprise ? 'reprise' : 'normal'} fermer={() => setMontre(false)} /> : null}
    </View>
  );
}

/** Un lien discret, pour les actions secondaires. */
function Lien({ titre, onPress }: { titre: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8}>
      <Text style={s.lien}>{titre}</Text>
    </Pressable>
  );
}

/** « Je ne peux pas » : la raison, puis ce que l'app propose pour elle. */
function JeNePeuxPas({ raison, choisir, fermer }: { raison: Raison | null; choisir: (r: Raison) => void; fermer: () => void }) {
  const app = useApp();
  const courte = app.restants[0] ? ajusterSeance(SEANCES[app.restants[0]], 'courte') : null;
  const choix = RAISONS.find((r) => r.cle === raison);
  return (
    <Bloc style={{ gap: 12 }}>
      <View style={s.rang}>
        <Texte style={{ fontWeight: '800' }}>Qu'est-ce qui se passe ?</Texte>
        <Pressable accessibilityRole="button" accessibilityLabel="Fermer" onPress={fermer}><Text style={s.fermer}>✕</Text></Pressable>
      </View>
      <View style={s.raisons}>
        {RAISONS.map((r) => (
          <Pressable key={r.cle} accessibilityRole="button" onPress={() => choisir(r.cle)} style={[s.raison2, raison === r.cle && s.raisonActive]}>
            <Text style={[s.raisonTexte, raison === r.cle && { color: C.blanc }]}>{r.libelle}</Text>
          </Pressable>
        ))}
      </View>
      {choix ? <Discret>{choix.reponse}</Discret> : null}
      {(raison === 'temps' || raison === 'voyage') && courte ? (
        <Bouton titre={`Version courte · ${courte.dureeMin} min`} onPress={() => { fermer(); app.demarrerSeance(app.restants[0], true); }} />
      ) : null}
      {raison === 'fatigue' ? <Bouton titre="Faire la récup (20 min)" onPress={() => { fermer(); app.faireRecup(); }} /> : null}
      {raison === 'malade' || raison === 'blesse' || raison === 'voyage' ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {DUREES_PAUSE.map((j) => <View key={j} style={{ flex: 1 }}><Bouton titre={`Pause ${j} j`} variante="contour" onPress={() => { fermer(); app.mettreEnPause(j); }} /></View>)}
        </View>
      ) : null}
      {raison === 'envie' ? <Bouton titre="Ok, à plus tard" variante="contour" onPress={() => { app.pasEnvie(); fermer(); }} /> : null}
      {/* Pas la forme ou pas pu s'entraîner : on passe à la case suivante, sans points. */}
      {raison && app.peutSauter ? (
        <>
          <Lien titre="Sauter cette case (0 point)" onPress={() => { fermer(); app.sauterCase(); }} />
        </>
      ) : null}
    </Bloc>
  );
}

/** Le plan est en pause : rien à faire, sauf reprendre quand on se sent prêt. */
function EnPause() {
  const app = useApp();
  return (
    <View style={{ flex: 1, backgroundColor: C.encre }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: C.encre3 }}>
        <View style={s.bandeau}>
          <Text style={[s.bandeauPetit, { color: C.ivoire }]}>Plan en pause</Text>
          <Text style={[s.feu, { color: C.ivoire }]}>PAUSE</Text>
          <Text style={[s.raison, { color: C.ivoire }]}>Encore {pluriel(app.etat.suivi.pause, 'jour')}</Text>
        </View>
      </SafeAreaView>
      <ScrollView contentContainerStyle={s.contenu}>
        <KiloDit texte="Repose-toi, le plan t'attend. Ta série et ta semaine sont gelées : tu ne perds rien." dort />
        <Discret>Au retour : une semaine de reprise, séances à 70 %.</Discret>
        <Bouton titre="Je me sens prêt, je reprends" onPress={app.reprendre} />
        {app.modeDev ? <Bouton titre="Démo : passer au jour suivant" variante="contour" onPress={app.jourSuivant} /> : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  fermer: { color: C.discretSombre, fontSize: 18, fontWeight: '700', paddingHorizontal: 4 },
  raisons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  raison2: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18, backgroundColor: C.encre3 },
  raisonActive: { backgroundColor: C.accent },
  raisonTexte: { color: C.ivoire, fontWeight: '700', fontSize: 14 },
  bandeau: { paddingHorizontal: 20, paddingTop: 8 + HAUT_WEB, paddingBottom: 22 },
  bandeauPetit: { color: C.encre, fontSize: 14, fontWeight: '700' },
  feu: { color: C.encre, fontSize: 76, fontWeight: '900', lineHeight: 82 },
  raison: { color: C.encre, fontSize: 18, fontWeight: '700' },
  contenu: { padding: 20, paddingBottom: BottomTabInset + 40, gap: 20 },
  rang: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  effort: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.encre2, borderRadius: 14, padding: 12 },
  effortFait: { opacity: 0.55 },
  effortType: { color: C.ivoire, fontSize: 11, fontWeight: '900', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3, overflow: 'hidden' },
  effortEtat: { color: C.ivoire, fontWeight: '800', fontSize: 15 },
  montre: { width: 58, height: 58, borderRadius: 29, borderWidth: 2, borderColor: C.encre3, alignItems: 'center', justifyContent: 'center' },
  liens: { flexDirection: 'row', justifyContent: 'center', gap: 24 },
  lien: { color: C.discretSombre, fontSize: 14, fontWeight: '700', textDecorationLine: 'underline', textAlign: 'center' },
});
