import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Barre, Bouton, Discret, Texte, Titre } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { EnvoyerMontre } from '@/features/montre/EnvoyerMontre';
import { METRES_PAR_TOUR, texteCharge, texteQuantite, type Format, type PasHyrox, type Seance } from '@/core';

import { ExerciceAuTemps } from './Commandes';
import { DecorCourse, DecorGeste } from './Decors';
import { Scene } from './Scene';
import { mmss, useMaintenant } from './temps';
import type { SerieFaite } from '@/state/store';

const jourJ = (p: PasHyrox) => texteCharge({ chargeKg: p.chargeCourseKg, parMain: p.parMain });

/** La séance Hyrox : le programme complet d'abord, puis un pas à la fois (400 m, atelier, 400 m, atelier…). */
export function Hyrox({ seance, pas, format, onFin, onQuitter }: { seance: Seance; pas: PasHyrox[]; format: Format; onFin: (s: SerieFaite[]) => void; onQuitter: () => void }) {
  const [i, setI] = useState<number | null>(null);
  const [montre, setMontre] = useState(false);
  const [debut, setDebut] = useState(0);
  const [journal, setJournal] = useState<SerieFaite[]>([]);
  const maintenant = useMaintenant(i !== null);
  const ateliers = pas.filter((p) => p.type === 'atelier');

  if (i === null) {
    return (
      <>
        <Scene titre={`${seance.dureeMin} min environ`} onQuitter={onQuitter} decor={<DecorGeste geste="pousser" />}>
          <View style={{ gap: 4 }}>
            <Titre taille={32}>{seance.nom}</Titre>
            <Texte>{ateliers.length} tours, sans pause : {METRES_PAR_TOUR} m de course, puis un atelier. C'est le format du jour J, avec des distances et des poids réduits.</Texte>
          </View>
          <Bouton titre="Commencer l'échauffement" onPress={() => { setI(0); setDebut(Date.now()); }} />
          <View>
            {ateliers.map((p, n) => (
              <View key={p.nom + n} style={s.ligne}>
                <Text style={s.numero}>{n + 1}</Text>
                <Texte style={{ flex: 1, fontFamily: P.gras }}>{p.nom}</Texte>
                <View style={{ alignItems: 'flex-end' }}>
                  <Texte>{texteQuantite(p.quantite)}</Texte>
                  {p.chargeKg ? <Discret>{texteCharge(p)}{p.chargeCourseKg ? ` · jour J ${jourJ(p)}` : ''}</Discret> : null}
                </View>
              </View>
            ))}
          </View>
          <Discret>Baisse les poids si ta technique se dégrade. Traîneaux : le poids comprend le traîneau.</Discret>
          <Bouton titre="Vers ma montre" variante="contour" onPress={() => setMontre(true)} />
        </Scene>
        {montre ? <EnvoyerMontre id={seance.id} format={format} fermer={() => setMontre(false)} /> : null}
      </>
    );
  }

  const p = pas[i];
  const suivant = pas[i + 1];
  const tour = pas.slice(0, i + 1).filter((x) => x.type === 'course').length;
  const fait = () => {
    const suite = p.type !== 'atelier' ? journal : [...journal, {
      exercice: `${p.nom} · ${texteQuantite(p.quantite)}`, reps: 'reps' in p.quantite ? p.quantite.reps : 1, chargeKg: p.chargeKg ?? 0,
      dureeSec: 'sec' in p.quantite ? p.quantite.sec : undefined,
    }];
    setJournal(suite);
    if (suivant) setI(i + 1);
    else onFin(suite);
  };
  const charge = texteCharge(p);
  return (
    <Scene
      titre={p.type === 'course' || p.type === 'atelier' ? `Tour ${tour} sur ${ateliers.length} · ${mmss((maintenant - debut) / 1000)}` : seance.nom}
      confirmer onEnregistrer={journal.length ? () => onFin(journal) : undefined} onQuitter={onQuitter}
      decor={p.type === 'course' ? <DecorCourse /> : p.geste === 'squat' ? null : <DecorGeste key={p.geste} geste={p.geste} libre={!p.chargeKg} />}>
      <Barre ratio={i / pas.length} hauteur={8} />
      <View style={{ gap: 4 }}>
        <Titre taille={32}>{p.nom}</Titre>
        <Texte>{p.consigne}</Texte>
      </View>
      {'sec' in p.quantite ? <ExerciceAuTemps key={i} secondes={p.quantite.sec} onFin={fait} /> : (
        <>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={s.chiffre}><Text style={s.valeur}>{'metres' in p.quantite ? `${p.quantite.metres} m` : p.quantite.reps}</Text><Discret>{'metres' in p.quantite ? 'distance' : 'répétitions'}</Discret></View>
            {charge ? <View style={s.chiffre}><Text style={s.valeur}>{charge}</Text><Discret>{p.chargeCourseKg ? `jour J ${jourJ(p)}` : 'charge'}</Discret></View> : null}
          </View>
          <Bouton titre={p.type === 'course' ? 'Arrivé à l\'atelier' : 'Atelier fini'} onPress={fait} />
        </>
      )}
      {suivant ? <Discret style={{ textAlign: 'center' }}>Ensuite : {suivant.nom}, {texteQuantite(suivant.quantite)}{suivant.chargeKg ? `, ${texteCharge(suivant)}` : ''}</Discret> : null}
    </Scene>
  );
}

const s = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, borderBottomWidth: 1, borderColor: C.ligne },
  numero: { width: 24, color: C.accent, fontFamily: P.noir, fontSize: 28, lineHeight: 32 },
  chiffre: { flex: 1, backgroundColor: C.craie, borderRadius: 18, paddingVertical: 12, alignItems: 'center' },
  valeur: { color: C.nuit, fontSize: 38, lineHeight: 40, fontFamily: P.noir },
});
