import { useMemo } from 'react';
import { Text, View } from 'react-native';

import { Barre, Barres, Bloc, Discret, Ecran, Ligne, Section, Texte, Titre } from '@/components/ui';
import { Embleme } from '@/components/ui/Embleme';
import { C, RANGS } from '@/constants/couleurs';
import { avancement, comparerSoi, LEGENDE, PALIERS, pluriel, rangPour, ratioDuSuivi, rythme, seancesPourMonter } from '@/core';
import { useApp } from '@/state/store';

import { CourbeAvancement } from './Graphiques';

// Jauge du rythme : de 0 à 2, avec les seuils 0,8 et 1,3 (voir rythme() dans src/core/effort.ts).
const JAUGE_MAX = 2;

/** Onglet Progrès : rang, comparaison, avancement, effort, rythme, records, dernières séances. */
export function Progression() {
  const app = useApp();
  const { etat } = app;
  // En dev, tant qu'il n'y a aucune séance, l'écran montre 8 semaines de fausses données (rien n'est enregistré).
  const demo = useMemo(() => (app.modeDev && etat.historique.length === 0 ? app.progresDemo() : null), [app.modeDev, etat.historique.length, etat.profil]);
  const suivi = demo?.suivi ?? etat.suivi;
  const historique = demo?.historique ?? etat.historique;
  const records = demo?.records ?? etat.records;
  const points = demo?.points ?? etat.points;
  const caseActuelle = demo?.caseActuelle ?? etat.caseActuelle;
  const ratio = demo ? ratioDuSuivi(suivi) : app.ratio;
  const rang = rangPour(points);

  const etatRythme = ratio === null ? null : rythme(ratio);
  const valeurs = [...suivi.chargesPassees.slice(-7), suivi.pointsSemaine];
  const max = Math.max(1000, ...valeurs) * 1.15;
  const parSeance = historique.length ? historique.reduce((a, h) => a + h.points, 0) / historique.length : 250;
  const comparaisons = comparerSoi(suivi.pointsSemaine, suivi.chargesPassees);
  const objectif = app.prochain;

  return (
    <Ecran>
      {demo ? <Text style={{ color: C.discretSombre, fontSize: 12, fontWeight: '800', textAlign: 'center' }}>DONNÉES DE DÉMO · MODE DEV</Text> : null}

      {/* Le rang : les points d'effort servent à grimper. */}
      <Bloc style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Embleme palier={rang.palier} division={rang.division} taille={78} />
          <View style={{ flex: 1, gap: 2 }}>
            <Titre taille={34}>{rang.nom}</Titre>
            <Discret>{points.toLocaleString('fr-FR')} points</Discret>
          </View>
        </View>
        <Barre ratio={rang.progression} couleur={RANGS[rang.palier][0]} hauteur={12} />
        <Discret>{rang.prochain ? `${rang.prochain} dans ${rang.reste} points (≈ ${pluriel(seancesPourMonter(rang.reste, parSeance), 'séance')})` : 'Tout en haut.'}</Discret>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {[...PALIERS, LEGENDE].map((nom, i) => (
            <View key={nom} style={{ alignItems: 'center', gap: 2, opacity: i === rang.palier ? 1 : i < rang.palier ? 0.75 : 0.3 }}>
              <Embleme palier={i} division={i === PALIERS.length ? null : 'I'} taille={i === rang.palier ? 34 : 26} />
              <Text style={{ color: C.discretSombre, fontSize: 10, fontWeight: i === rang.palier ? '900' : '600' }}>{nom}</Text>
            </View>
          ))}
        </View>
      </Bloc>

      {/* Toi contre toi. */}
      {comparaisons.length ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {comparaisons.map((c) => (
            <Bloc key={c.titre} style={{ flex: 1, gap: 2 }}>
              <Discret>{c.titre}</Discret>
              <Titre taille={28}>{c.hausse === null ? '=' : c.hausse ? '▲' : '▼'} {c.valeur}</Titre>
              <Discret style={{ fontSize: 12 }}>{c.detail}</Discret>
            </Bloc>
          ))}
        </View>
      ) : null}

      <View style={{ gap: 8 }}>
        <Section>Avancement</Section>
        {objectif ? (
          <View style={{ gap: 6 }}>
            <Ligne style={{ borderBottomWidth: 0, minHeight: 0 }}>
              <Text style={{ color: C.objectif, fontWeight: '800' }}>★ {objectif.libelle}</Text>
              <Discret>case {caseActuelle + 1} / {objectif.caseCible + 1}</Discret>
            </Ligne>
            <Barre ratio={Math.max(0.02, avancement(objectif, caseActuelle))} couleur={C.objectif} />
          </View>
        ) : null}
        <CourbeAvancement parSemaine={[...suivi.casesPassees.slice(-7), suivi.casesSemaine]} plan={app.casesParSemaine} />
      </View>

      <View style={{ gap: 8 }}>
        <Ligne style={{ borderBottomWidth: 0, minHeight: 0 }}>
          <Section>Effort</Section>
          <Discret>{suivi.pointsSemaine} points cette semaine</Discret>
        </Ligne>
        <Barres valeurs={valeurs} etiquettes={valeurs.map((_, i) => (i === valeurs.length - 1 ? 'Cette sem.' : `S-${valeurs.length - 1 - i}`))} max={max} />
      </View>

      <Bloc>
        <Ligne style={{ borderBottomWidth: 0, minHeight: 0 }}>
          <Discret>Rythme</Discret>
          {/* Exception à la règle des couleurs, voulue : le rythme reprend le vert (bien dosé) et le rouge (trop vite). */}
          <Text style={{ fontSize: 24, fontWeight: '900', color: etatRythme === 'Trop vite' ? C.rouge : etatRythme === 'Bien dosé' ? C.vert : C.ivoire }}>{etatRythme ? etatRythme.toUpperCase() : 'À VENIR'}</Text>
        </Ligne>
        <View style={{ height: 22, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', gap: 3, height: 12 }}>
            <View style={{ flex: 0.8, borderRadius: 6, backgroundColor: C.encre3 }} />
            <View style={{ flex: 0.5, borderRadius: 6, backgroundColor: C.vert }} />
            <View style={{ flex: JAUGE_MAX - 1.3, borderRadius: 6, backgroundColor: C.rouge }} />
          </View>
          {ratio !== null ? (
            <View style={{ position: 'absolute', left: `${(Math.min(ratio, JAUGE_MAX) / JAUGE_MAX) * 100}%`, marginLeft: -3, width: 6, height: 22, borderRadius: 3, backgroundColor: C.ivoire }} />
          ) : null}
        </View>
      </Bloc>

      <View>
        <Section>Records</Section>
        <Ligne><Texte>Squat · max estimé</Texte><Texte style={{ fontWeight: '900', fontSize: 20 }}>{records.squat ? `${records.squat} kg` : '—'}</Texte></Ligne>
        <Ligne><Texte>Développé couché · max estimé</Texte><Texte style={{ fontWeight: '900', fontSize: 20 }}>{records.couche ? `${records.couche} kg` : '—'}</Texte></Ligne>
      </View>

      {historique.length ? (
        <View>
          <Section>Dernières séances</Section>
          {historique.slice(0, 5).map((h, i) => (
            <Ligne key={i}>
              <View style={{ flex: 1 }}>
                <Texte style={{ fontWeight: '700' }}>{h.nom}</Texte>
                <Discret>{h.jour} · {h.dureeMin} min</Discret>
              </View>
              <Texte style={{ fontWeight: '700' }}>+{h.points}</Texte>
            </Ligne>
          ))}
        </View>
      ) : null}
    </Ecran>
  );
}
