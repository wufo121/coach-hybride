import { Text, View } from 'react-native';

import { Barre, Barres, Bloc, Discret, Ecran, Ligne, Section, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { avancement, comparerSoi, etapesParSemaine, prochainObjectif, rythme } from '@/core';
import { useApp } from '@/state/store';

import { CourbeAvancement } from './Graphiques';
import { useProgres } from './useProgres';

// Jauge du rythme : de 0 à 2, avec les seuils 0,8 et 1,3 (voir rythme() dans src/core/effort.ts).
const JAUGE_MAX = 2;

/** Page Progrès (onglet Moi) : comparaison, avancement, effort, rythme, records, dernières séances. */
export function Progression() {
  const app = useApp();
  const { suivi, historique, records, bornes, ratio, demo } = useProgres();

  const etatRythme = ratio === null ? null : rythme(ratio);
  const valeurs = [...suivi.chargesPassees.slice(-7), suivi.pointsSemaine];
  const max = Math.max(1000, ...valeurs) * 1.15;
  const comparaisons = comparerSoi(suivi.pointsSemaine, suivi.chargesPassees);
  const objectif = prochainObjectif(app.etat.objectifs, bornes);

  return (
    <Ecran>
      {demo ? <Text style={{ color: C.discret, fontSize: 13, fontFamily: P.gras, textAlign: 'center' }}>Données de démo, mode dev</Text> : null}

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
              <Texte style={{ fontFamily: P.gras }}>{objectif.libelle}</Texte>
              <Discret>borne {Math.round(bornes)} sur {objectif.borneCible}</Discret>
            </Ligne>
            <Barre ratio={Math.max(0.02, avancement(objectif, bornes))} couleur={C.objectif} />
          </View>
        ) : null}
        <CourbeAvancement parSemaine={[...suivi.etapesPassees.slice(-7), suivi.etapesSemaine]} plan={etapesParSemaine(app.etat.profil!)} />
      </View>

      <View style={{ gap: 8 }}>
        <Ligne style={{ borderBottomWidth: 0, minHeight: 0 }}>
          <Section>Charge</Section>
          <Discret>{suivi.pointsSemaine} cette semaine</Discret>
        </Ligne>
        <Barres valeurs={valeurs} etiquettes={valeurs.map((_, i) => (i === valeurs.length - 1 ? 'Cette sem.' : `S-${valeurs.length - 1 - i}`))} max={max} />
        <Discret>Minutes × difficulté : ce que ton corps encaisse. Elle surveille ton rythme, elle ne rapporte pas de points.</Discret>
      </View>

      <Bloc>
        <Ligne style={{ borderBottomWidth: 0, minHeight: 0 }}>
          <Discret>Rythme</Discret>
          {/* Exception à la règle des couleurs, voulue : le rythme reprend le vert (bien dosé) et le rouge (trop vite). */}
          <Text style={{ fontSize: 32, fontFamily: P.noir, color: etatRythme === 'Trop vite' ? '#B52A22' : etatRythme === 'Bien dosé' ? '#0E7040' : C.nuit }}>{etatRythme ? etatRythme : 'À venir'}</Text>
        </Ligne>
        <View style={{ height: 22, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', gap: 3, height: 12 }}>
            <View style={{ flex: 0.8, borderRadius: 6, backgroundColor: C.ligne }} />
            <View style={{ flex: 0.5, borderRadius: 6, backgroundColor: C.vert }} />
            <View style={{ flex: JAUGE_MAX - 1.3, borderRadius: 6, backgroundColor: C.rouge }} />
          </View>
          {ratio !== null ? (
            <View style={{ position: 'absolute', left: `${(Math.min(ratio, JAUGE_MAX) / JAUGE_MAX) * 100}%`, marginLeft: -3, width: 6, height: 22, borderRadius: 3, backgroundColor: C.nuit }} />
          ) : null}
        </View>
      </Bloc>

      <View>
        <Section>Records</Section>
        <Ligne><Texte>Squat · max estimé</Texte><Texte style={{ fontFamily: P.noir, fontSize: 26 }}>{records.squat ? `${records.squat} kg` : '—'}</Texte></Ligne>
        <Ligne><Texte>Développé couché · max estimé</Texte><Texte style={{ fontFamily: P.noir, fontSize: 26 }}>{records.couche ? `${records.couche} kg` : '—'}</Texte></Ligne>
      </View>

      {historique.length ? (
        <View>
          <Section>Dernières séances</Section>
          {historique.slice(0, 5).map((h, i) => (
            <Ligne key={i}>
              <View style={{ flex: 1 }}>
                <Texte style={{ fontFamily: P.gras }}>{h.nom}</Texte>
                <Discret>{h.jour} · {h.dureeMin} min</Discret>
              </View>
              <Texte style={{ fontFamily: P.gras }}>+{h.points}</Texte>
            </Ligne>
          ))}
        </View>
      ) : null}
    </Ecran>
  );
}
