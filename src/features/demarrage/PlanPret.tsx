import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { apiDisponible } from '@/api/client';
import { Bloc, Bouton, Discret, Lien, Texte } from '@/components/ui';
import { AvatarSaute } from '@/components/ui/avatar/Avatar';
import { SymboleEffort } from '@/components/ui/SymboleEffort';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { allures, formaterAllure, joursAvantCourse, planSemaine, pluriel } from '@/core';
import { Connexion } from '@/features/compte/Connexion';
import { useApp } from '@/state/store';

import { Page } from './Page';

/** Le plan révélé, avec sa première semaine, puis (si un serveur existe) la proposition de le sauvegarder. */
export function PlanPret() {
  const { etat, effortsParSemaine, seancePour, ouvrirLePlan } = useApp();
  const [compte, setCompte] = useState(false);
  const p = etat.profil!;
  const connecte = !!etat.jeton;
  // Le compte vient d'être créé : le plan est sauvegardé, on peut y aller.
  useEffect(() => { if (compte && connecte) ouvrirLePlan(); }, [compte, connecte]);

  if (compte) {
    return (
      <Page titre="Sauvegarde ton plan" aide="Avec un compte, tu retrouves ton plan et tes progrès à chaque ouverture, même sur un autre téléphone." retour={() => setCompte(false)}
        bas={<Lien titre="Plus tard" onPress={ouvrirLePlan} />}>
        <Connexion creation />
        <Discret>Sans compte, rien n'est gardé quand tu fermes l'app. Tu pourras en créer un plus tard dans ton profil.</Discret>
      </Page>
    );
  }

  const semaines = p.course ? Math.round(joursAvantCourse(p.course.date) / 7) : null;
  const rythme = `${pluriel(effortsParSemaine, 'séance')} par semaine`;
  const facile = p.niveau ? formaterAllure(allures(p.niveau).facile) : null;
  return (
    <Page titre={p.course ? `Ton plan ${p.course.type} est prêt` : `${p.prenom}, ton plan est prêt`} aide={semaines ? `${pluriel(semaines, 'semaine')}, ${rythme}` : `${rythme}, à ton rythme`}
      bas={<Bouton titre="C'est parti" onPress={() => (apiDisponible && !connecte ? setCompte(true) : ouvrirLePlan())} />}>
      <View style={s.scene}><AvatarSaute taille={170} /></View>
      <View style={{ gap: 8 }}>
        <Text style={s.titre}>Ta première semaine</Text>
        {planSemaine(p).map((etape, i) => (
          <View key={i} style={s.jour}>
            <Text style={s.numero}>{i + 1}</Text>
            <View style={{ flex: 1, gap: 8 }}>
              {etape.efforts.map((id, j) => {
                const x = seancePour(id);
                return (
                  <View key={j} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <SymboleEffort type={x.type} taille={16} />
                    <Text style={s.nom}>{x.nom}</Text>
                    <Discret>{x.dureeMin} min{x.km ? `, ${String(x.km).replace('.', ',')} km` : ''}</Discret>
                  </View>
                );
              })}
            </View>
          </View>
        ))}
        <Discret>Fais-les les jours qui t'arrangent. Chaque matin, ton check-in ajuste la séance à ta forme.</Discret>
      </View>
      {p.niveau && facile ? (
        <Bloc>
          <Texte style={{ fontFamily: P.gras }}>Ton allure facile : environ {facile} au kilomètre</Texte>
          <Texte>
            {p.niveau.course === 'Débutant' ? 'Tu dois pouvoir parler en courant. Sinon, marche une minute et repars : ça compte autant.' : 'Tu dois pouvoir parler en courant. Si ce n\'est pas le cas, ralentis.'}
          </Texte>
          {p.niveau.chrono ? null : <Discret>C'est une estimation. Ajoute un chrono dans ton profil pour l'affiner.</Discret>}
        </Bloc>
      ) : null}
    </Page>
  );
}

const s = StyleSheet.create({
  scene: { alignItems: 'center', backgroundColor: C.craie, borderRadius: 24, paddingTop: 14 },
  titre: { color: C.nuit, fontFamily: P.gras, fontSize: 18 },
  jour: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, borderRadius: 18, backgroundColor: C.craie, paddingHorizontal: 14, paddingVertical: 12 },
  numero: { color: C.accent, fontFamily: P.noir, fontSize: 30, lineHeight: 32, minWidth: 20, textAlign: 'center' },
  nom: { flex: 1, color: C.nuit, fontFamily: P.demi, fontSize: 15.5, lineHeight: 20 },
});
