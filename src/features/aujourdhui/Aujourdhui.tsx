import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bloc, Bouton, Discret, HAUT_WEB, Puce, Puces, Texte } from '@/components/ui';
import { KiloDit } from '@/components/ui/Kilo';
import { C } from '@/constants/couleurs';
import { BottomTabInset } from '@/constants/theme';
import { adapterSeance, ajusterSeance, DUREES_PAUSE, pluriel, prochainObjectif, RAISONS, SEANCES, semaineDeLaCase, type IdSeance, type NiveauFeu, type Raison, type Seance } from '@/core';
import { CheckIn } from '@/features/checkin/CheckIn';
import { EnvoyerMontre } from '@/features/montre/EnvoyerMontre';
import { useApp } from '@/state/store';

const COULEUR: Record<NiveauFeu, string> = { vert: C.vert, orange: C.orange, rouge: C.rouge };

/** « 45 min · 8,2 km · D+ 400 m » : ce qu'il faut savoir avant de partir. */
const details = (x: Seance) => [`${x.dureeMin} min`, x.km ? `${String(x.km).replace('.', ',')} km` : '', x.denivele ? `D+ ${x.denivele} m` : ''].filter(Boolean).join(' · ');

/** L'écran du jour : le feu en bref, la séance et son bouton, puis le reste (Kilo, bilan, objectif). */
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
    : etat.recupDuJour && app.feuRouge?.recup !== false
      ? 'Récup faite, journée validée. Ta case t\'attend, reviens en forme.'
    : app.feuRouge
      ? etat.repos && app.feuRouge.recup ? 'Repos complet, c\'est noté. Ta case t\'attend, et la récup reste possible si tu changes d\'avis.' : app.feuRouge.texte
    : etat.repos
      ? 'Pas envie aujourd\'hui, c\'est noté, aucune pression. Ta case t\'attend sur la carte.'
      : adaptee && seancePrevue && seanceDuJour
        ? `${feu.cle} : on remplace « ${seancePrevue.nom} » par « ${seanceDuJour.nom} ». Tu récupères, tu progresses.`
        : feu.niveau === 'vert' ? 'Feu vert : séance prévue, sans retenue.' : `${feu.cle} : la séance prévue est déjà légère, on la garde.`;

  const peutLancer = !!seanceDuJour && !etat.repos;
  // Un effort à lancer s'affiche tel qu'il sera fait (adapté au feu, comme demarrerSeance dans le store) ; sinon, tel que prévu au plan.
  const version = (id: IdSeance, lancer: boolean) => ajusterSeance((lancer && adapterSeance(id, feu.niveau)) || SEANCES[id], app.enReprise ? 'reprise' : 'normal');
  const choixRouge = !!app.feuRouge && !fait && !etat.recupDuJour;
  // Kilo passe devant seulement quand il a une nouvelle à annoncer ; sinon la séance vient en premier.
  const kiloDevant = !peutLancer || fait || etat.recupDuJour;
  const kilo = <KiloDit texte={phrase} dort={feu.niveau === 'rouge' || etat.repos || !!blocage} />;
  // Le prochain effort est mis en avant ; les autres efforts de la case (à faire ou déjà faits) sont listés dessous.
  const autres = peutLancer ? etape.efforts.filter((id) => id !== restants[0]) : etape.efforts;

  return (
    <View style={{ flex: 1, backgroundColor: C.encre }}>
      <Bandeau
        fond={COULEUR[feu.niveau]} titre={`Feu ${feu.niveau}`} detail={feu.raison}
        action={(
          <Pressable accessibilityRole="button" accessibilityLabel="Refaire le check-in" onPress={app.refaireCheckIn} style={({ pressed }) => [s.bandeauBouton, pressed && s.appuye]}>
            <Text style={s.bandeauBoutonTexte}>↻ Check-in</Text>
          </Pressable>
        )}
      />
      <ScrollView contentContainerStyle={s.contenu}>
        {kiloDevant ? kilo : null}

        {/* Feu rouge : la case attend. Récup proposée, sauf en cas de vraie douleur (repos complet). */}
        {choixRouge && (app.feuRouge?.recup || !etat.repos) ? (
          <View style={{ gap: 10 }}>
            {app.feuRouge?.recup ? <Bouton titre="Faire la récup (20 min)" variante={etat.repos ? 'contour' : 'accent'} onPress={app.faireRecup} /> : null}
            {etat.repos ? null : <Bouton titre="Repos complet" variante="contour" onPress={app.pasEnvie} />}
          </View>
        ) : null}

        {/* La case : le prochain effort et son bouton. Dans une case double, on peut commencer par l'autre. */}
        <Bloc style={s.carte}>
          <View style={s.rang}>
            <Discret>Case {etat.caseActuelle + 1}{double ? ' · double' : ''}</Discret>
            <Discret>Semaine {semaine + 1} · {caseDansSemaine}/{app.casesParSemaine}</Discret>
          </View>
          {peutLancer && seanceDuJour ? (
            <>
              <View style={{ gap: 6 }}>
                <Text style={[s.type, { backgroundColor: seanceDuJour.type === 'course' ? C.accent : C.encre3 }]}>{seanceDuJour.type === 'course' ? 'COURSE' : 'RENFO'}</Text>
                <Text accessibilityRole="header" style={s.seance}>{seanceDuJour.nom}</Text>
                <Texte style={{ fontWeight: '700' }}>{details(seanceDuJour)}</Texte>
                {adaptee && seancePrevue ? <Discret>Prévu : <Text style={s.barre}>{seancePrevue.nom}</Text></Discret> : null}
                {app.enReprise ? <Discret>Semaine de reprise : séances à 70 % (encore {pluriel(etat.suivi.reprise, 'jour')}).</Discret> : null}
              </View>
              <Bouton titre="Démarrer" onPress={() => app.demarrerSeance()} />
            </>
          ) : null}
          {autres.map((id) => {
            const faitIci = !restants.includes(id);
            const lancer = !faitIci && peutLancer;
            const seance = version(id, lancer);
            const type = seance.type === 'course' ? 'Course' : 'Renfo';
            return (
              <Pressable
                key={id} disabled={!lancer} onPress={() => app.demarrerSeance(id)} accessibilityRole={lancer ? 'button' : undefined}
                accessibilityLabel={lancer ? `Commencer par ${seance.nom}, ${details(seance)}` : undefined}
                style={({ pressed }) => [s.effort, faitIci && s.effortFait, pressed && s.appuye]}>
                <View style={{ flex: 1 }}>
                  <Texte style={{ fontWeight: '600' }}>{seance.nom}</Texte>
                  <Discret>{type} · {faitIci ? 'fait' : details(seance)}</Discret>
                </View>
                {faitIci ? <Text style={s.effortEtat}>✓</Text> : lancer ? <Text style={s.effortAction}>Faire d'abord ›</Text> : null}
              </Pressable>
            );
          })}
        </Bloc>

        {!seanceDuJour && blocage && !fait ? <Discret>{blocage}</Discret> : null}
        {etat.repos && seanceDuJour ? <Bouton titre="Finalement, je m'entraîne" variante="contour" onPress={app.basculerRepos} /> : null}
        {choixRouge && app.peutSauter ? <Lien titre="Sauter cette case (0 point)" onPress={app.sauterCase} /> : null}
        {peutLancer && nePeutPas ? <JeNePeuxPas raison={raison} choisir={setRaison} fermer={() => { setNePeutPas(false); setRaison(null); }} /> : null}
        {peutLancer && !nePeutPas ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Bouton titre="Je ne peux pas" variante="contour" onPress={() => setNePeutPas(true)} /></View>
            <View style={{ flex: 1 }}><Bouton titre="Vers ma montre" variante="contour" onPress={() => setMontre(true)} /></View>
          </View>
        ) : null}

        {kiloDevant ? null : kilo}

        {/* Le bilan des semaines passées : il propose, il n'impose jamais, et ne passe pas devant la séance. */}
        {app.bilan ? (
          <Bloc fond={C.encre2} style={{ gap: 10, borderWidth: 2, borderColor: C.objectif }}>
            <Texte style={{ fontWeight: '800' }}>Bilan de la semaine</Texte>
            {app.bilan.messages.map((m) => <Discret key={m}>{m}</Discret>)}
            {app.bilan.proposerJours ? <Bouton titre={`Passer à ${pluriel(app.bilan.proposerJours, 'jour')}`} variante="clair" onPress={() => app.accepterBilan(app.bilan!.proposerJours!)} /> : null}
            <Bouton titre={app.bilan.proposerJours ? 'Non, je garde mon plan' : 'Compris'} variante="contour" onPress={app.ignorerBilan} />
          </Bloc>
        ) : null}

        <View style={s.rang}>
          <Text style={s.objectif}>{objectif ? `★ ${objectif.libelle} · ${pluriel(objectif.caseCible - etat.caseActuelle, 'case')}` : ''}</Text>
          <Discret>{pluriel(etat.suivi.serieJours, 'jour')} de suite</Discret>
        </View>
        {app.modeDev ? <Lien titre="Démo : passer au jour suivant" onPress={app.jourSuivant} /> : null}
      </ScrollView>
      {montre && seanceDuJour ? <EnvoyerMontre id={seanceDuJour.id} format={app.enReprise ? 'reprise' : 'normal'} fermer={() => setMontre(false)} /> : null}
    </View>
  );
}

/** Le bandeau du haut : l'état du jour en deux lignes, pour laisser la place à la séance. */
function Bandeau({ fond, titre, detail, couleur = C.encre, action }: { fond: string; titre: string; detail: string; couleur?: string; action?: ReactNode }) {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: fond }}>
      <View style={s.bandeau}>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={[s.feu, { color: couleur }]}>{titre.toUpperCase()}</Text>
          <Text style={[s.detail, { color: couleur }]}>{detail}</Text>
        </View>
        {action}
      </View>
    </SafeAreaView>
  );
}

/** Une action secondaire en texte, avec une zone tactile de 48 px. */
function Lien({ titre, onPress }: { titre: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.lien, pressed && s.appuye]}>
      <Text style={s.lienTexte}>{titre}</Text>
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
        <Pressable accessibilityRole="button" accessibilityLabel="Fermer" onPress={fermer} style={s.fermerZone}><Text style={s.fermer}>✕</Text></Pressable>
      </View>
      <Puces>
        {RAISONS.map((r) => <Puce key={r.cle} libelle={r.libelle} actif={raison === r.cle} fond={C.encre3} onPress={() => choisir(r.cle)} />)}
      </Puces>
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
        <Lien titre="Sauter cette case (0 point)" onPress={() => { fermer(); app.sauterCase(); }} />
      ) : null}
    </Bloc>
  );
}

/** Le plan est en pause : rien à faire, sauf reprendre quand on se sent prêt. */
function EnPause() {
  const app = useApp();
  return (
    <View style={{ flex: 1, backgroundColor: C.encre }}>
      <Bandeau fond={C.encre3} couleur={C.ivoire} titre="Plan en pause" detail={`Encore ${pluriel(app.etat.suivi.pause, 'jour')}`} />
      <ScrollView contentContainerStyle={s.contenu}>
        <KiloDit texte="Repose-toi, le plan t'attend. Ta série et ta semaine sont gelées : tu ne perds rien." dort />
        <Discret>Au retour : une semaine de reprise, séances à 70 %.</Discret>
        <Bouton titre="Je reprends le plan" onPress={app.reprendre} />
        {app.modeDev ? <Bouton titre="Démo : passer au jour suivant" variante="contour" onPress={app.jourSuivant} /> : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  fermerZone: { width: 48, height: 48, marginRight: -12, marginVertical: -8, alignItems: 'center', justifyContent: 'center' },
  fermer: { color: C.discretSombre, fontSize: 18, fontWeight: '700' },
  bandeau: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 8 + HAUT_WEB, paddingBottom: 14 },
  feu: { fontSize: 28, fontWeight: '900', lineHeight: 34 },
  detail: { fontSize: 15, fontWeight: '700', lineHeight: 20 },
  bandeauBouton: { minHeight: 48, borderRadius: 24, borderWidth: 2, borderColor: C.encre, paddingHorizontal: 14, justifyContent: 'center' },
  bandeauBoutonTexte: { color: C.encre, fontSize: 14, fontWeight: '800' },
  contenu: { padding: 20, paddingBottom: BottomTabInset + 40, gap: 16 },
  rang: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  carte: { gap: 14 },
  seance: { color: C.ivoire, fontSize: 25, fontWeight: '900', lineHeight: 31 },
  barre: { textDecorationLine: 'line-through' },
  effort: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, backgroundColor: C.encre3, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8 },
  effortFait: { opacity: 0.6 },
  type: { alignSelf: 'flex-start', color: C.ivoire, fontSize: 11, fontWeight: '900', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3, overflow: 'hidden' },
  effortEtat: { color: C.ivoire, fontWeight: '800', fontSize: 18 },
  effortAction: { color: C.ivoire, fontWeight: '700', fontSize: 13 },
  objectif: { flex: 1, color: C.objectif, fontSize: 14, fontWeight: '700' },
  lien: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  lienTexte: { color: C.ivoire, fontSize: 15, fontWeight: '600', textDecorationLine: 'underline', textAlign: 'center' },
  appuye: { opacity: 0.7 },
});
