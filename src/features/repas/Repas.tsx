import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Bloc, Bouton, Discret, Ecran, Ligne, Puce, Puces, Section, Texte, Titre } from '@/components/ui';
import { AvatarDit } from '@/components/ui/avatar/Avatar';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import {
  accorderGouts, besoinsDuJour, besoinsMoyens, compatibles, CRENEAUX, listeDeCourses, planDuJour, platsValides, quantiteLisible, RAYONS, SEANCES, type Gouts,
} from '@/core';
import { useApp } from '@/state/store';

const JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const AIME = ['Poulet', 'Bœuf haché 5 %', 'Saumon', 'Œufs', 'Riz basmati', 'Pâtes complètes', 'Patate douce', 'Avocat', 'Skyr', 'Beurre de cacahuète'];
const AIME_PAS = ['Brocolis', 'Épinards', 'Courgettes', 'Poivrons', 'Carottes', 'Saumon', 'Thon', 'Tofu', 'Œufs', 'Lentilles', 'Pois chiches', 'Avocat', 'Banane', 'Feta'];
const basculer = (liste: string[], x: string) => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x]);

/** Onglet Repas : la semaine de repas et la liste de courses, tout de suite. Les goûts s'affinent ensuite. */
export function Repas() {
  const app = useApp();
  const [reglage, setReglage] = useState(false);
  if (reglage) return <ChoixDesGouts fermer={() => setReglage(false)} />;
  return <Semaine gouts={app.goutsOuDefaut} regler={() => setReglage(true)} />;
}

function ChoixDesGouts({ fermer }: { fermer: () => void }) {
  const { definirGouts, goutsOuDefaut } = useApp();
  const [g, setG] = useState<Gouts>(goutsOuDefaut);
  /** Un régime change ce qu'on peut proposer : « Végétarien » retire le poulet des listes et des choix déjà faits. */
  const regime = (partiel: Partial<Gouts>) => setG(accorderGouts({ ...g, ...partiel }));
  return (
    <Ecran>
      <Titre>Tes goûts</Titre>
      <AvatarDit texte="Dis-moi ce que tu aimes, je m'occupe du menu et des courses." />
      <Texte style={{ fontFamily: P.gras, fontSize: 18 }}>Régime</Texte>
      <Puces>
        <Puce libelle="Omnivore" actif={!g.vegetarien} onPress={() => regime({ vegetarien: false })} />
        <Puce libelle="Végétarien" actif={g.vegetarien} onPress={() => regime({ vegetarien: true })} />
      </Puces>
      <Texte style={{ fontFamily: P.gras, fontSize: 18 }}>J'adore</Texte>
      <Puces>{compatibles(AIME, g).map((x) => <Puce key={x} libelle={x} actif={g.adore.includes(x)} onPress={() => setG({ ...g, adore: basculer(g.adore, x), aimePas: g.aimePas.filter((y) => y !== x) })} />)}</Puces>
      <Texte style={{ fontFamily: P.gras, fontSize: 18 }}>Je n'aime pas</Texte>
      <Puces>{compatibles(AIME_PAS, g).map((x) => <Puce key={x} libelle={x} actif={g.aimePas.includes(x)} onPress={() => setG({ ...g, aimePas: basculer(g.aimePas, x), adore: g.adore.filter((y) => y !== x) })} />)}</Puces>
      <Texte style={{ fontFamily: P.gras, fontSize: 18 }}>Sans</Texte>
      <Puces>{['lactose', 'gluten', 'fruits à coque', 'poisson'].map((x) => <Puce key={x} libelle={x.charAt(0).toUpperCase() + x.slice(1)} actif={g.sans.includes(x)} onPress={() => regime({ sans: basculer(g.sans, x) })} />)}</Puces>
      <Texte style={{ fontFamily: P.gras, fontSize: 18 }}>Temps en cuisine</Texte>
      <Puces>{[15, 30, 45].map((x) => <Puce key={x} libelle={`${x} min max`} actif={g.tempsMaxMin === x} onPress={() => setG({ ...g, tempsMaxMin: x })} />)}</Puces>
      <Texte style={{ fontFamily: P.gras, fontSize: 18 }}>Budget</Texte>
      <Puces>{[1, 2, 3].map((x) => <Puce key={x} libelle={'€'.repeat(x)} actif={g.budget === x} onPress={() => setG({ ...g, budget: x })} />)}</Puces>
      <Bouton titre="Mettre à jour mon menu" onPress={() => { definirGouts(g); fermer(); }} />
      <Bouton titre="Annuler" variante="contour" onPress={fermer} />
    </Ecran>
  );
}

function Semaine({ gouts, regler }: { gouts: Gouts; regler: () => void }) {
  const app = useApp();
  const { etat, seanceDuJour } = app;
  const profil = etat.profil!;
  const [onglet, setOnglet] = useState<'repas' | 'courses'>('repas');
  const [semaine, setSemaine] = useState(0);
  const aujourdhui = (new Date().getDay() + 6) % 7;
  const [jour, setJour] = useState(aujourdhui);
  const [ouvert, setOuvert] = useState<string | null>(null);

  // Calories : le jour même suit la séance réelle ; les autres jours, une moyenne selon le rythme choisi.
  const moyen = besoinsMoyens(profil);
  const derniere = etat.faitsAujourdhui[etat.faitsAujourdhui.length - 1];
  const seanceReelle = derniere ? SEANCES[derniere.id] : etat.repos ? null : seanceDuJour;
  const duJour = besoinsDuJour(profil, seanceReelle);
  const besoinsDe = (j: number) => (semaine === 0 && j === aujourdhui ? duJour : moyen);
  const besoins = besoinsDe(jour);
  const repas = planDuJour(besoins, jour, semaine, gouts, etat.decalages, etat.manges);
  const cle = (c: number) => `${semaine}-${jour}-${c}`;
  const manges = repas.filter((_, c) => etat.manges[cle(c)]);
  const mange = manges.reduce((a, r) => a + r.kcal, 0);
  const proteinesMenu = repas.reduce((a, r) => a + r.proteines, 0);
  const courses = listeDeCourses([0, 1, 2, 3, 4, 5, 6].map(besoinsDe), semaine, gouts, etat.decalages, etat.manges);

  return (
    <Ecran>
      <View style={{ backgroundColor: C.accent, marginHorizontal: -20, marginTop: -20, padding: 20, gap: 8, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
        <Text style={{ color: C.blanc, fontFamily: P.demi }}>{['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'][jour]} · {semaine ? 'semaine prochaine' : 'cette semaine'}</Text>
        <Titre taille={64} style={{ color: C.blanc }}>{besoins.kcal} <Text style={{ fontSize: 24 }}>kcal</Text></Titre>
        <View style={{ height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' }}>
          <View style={{ width: `${Math.min(100, (mange / besoins.kcal) * 100)}%`, height: 12, backgroundColor: C.blanc }} />
        </View>
        <Text style={{ color: C.blanc, fontFamily: P.demi }}>{mange} kcal mangées · {manges.reduce((a, r) => a + r.proteines, 0)} g de protéines</Text>
        <Text style={{ color: C.blanc, fontFamily: P.demi }}>Protéines du menu : {proteinesMenu} g, objectif {besoins.proteinesG} g</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Puce etire libelle="Repas" actif={onglet === 'repas'} onPress={() => setOnglet('repas')} />
        <Puce etire libelle="Courses" actif={onglet === 'courses'} onPress={() => setOnglet('courses')} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Puce etire libelle="Cette semaine" actif={semaine === 0} onPress={() => setSemaine(0)} />
        <Puce etire libelle="Semaine prochaine" actif={semaine === 1} onPress={() => setSemaine(1)} />
      </View>

      {etat.gouts ? null : (
        <Bloc>
          <Texte style={{ fontFamily: P.gras }}>Voici un premier menu</Texte>
          <Texte>Il ne tient pas encore compte de tes allergies, de ton régime ni de tes goûts.</Texte>
          <Bouton titre="Régler mes goûts" onPress={regler} />
        </Bloc>
      )}

      {onglet === 'repas' ? (
        <>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {JOURS.map((j, i) => <Puce key={i} etire libelle={j} actif={jour === i} onPress={() => { setJour(i); setOuvert(null); }} />)}
          </View>
          {repas.map((r, c) => {
            const k = cle(c);
            const fait = !!etat.manges[k];
            return (
              <View key={k} style={{ borderBottomWidth: 1, borderColor: C.ligne, paddingBottom: 10, gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: fait }} accessibilityLabel={`${CRENEAUX[c]} mangé`} onPress={() => app.basculerMange(k, r)}
                    style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: fait ? C.accent : C.craie, borderWidth: fait ? 0 : 2, borderColor: C.ligne, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: C.blanc, fontFamily: P.gras }}>{fait ? '✓' : ''}</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityState={{ expanded: ouvert === k }} style={{ flex: 1 }} onPress={() => setOuvert(ouvert === k ? null : k)}>
                    <Discret>{CRENEAUX[c]} · {r.minutes} min</Discret>
                    <Texte style={{ fontFamily: P.gras, textDecorationLine: fait ? 'line-through' : 'none' }}>{r.nom}</Texte>
                    <Discret>{r.kcal} kcal · {r.proteines} g prot. · {ouvert === k ? 'fermer' : 'recette'}</Discret>
                  </Pressable>
                  {fait || new Set(platsValides(c, gouts)).size < 2 ? null : <Puce libelle="Changer" onPress={() => app.autrePlat(k)} />}
                </View>
                {ouvert === k ? (
                  <View style={{ marginLeft: 56, gap: 8 }}>
                    {r.ingredients.map((i) => (
                      <View key={i.nom} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Texte>{i.nom}</Texte>
                        <Discret>{quantiteLisible(i.quantite, i.unite)}</Discret>
                      </View>
                    ))}
                    <Texte style={{ fontFamily: P.gras, marginTop: 4 }}>Recette</Texte>
                    {r.etapes.map((e, n) => <Texte key={n}>{n + 1}. {e}</Texte>)}
                    <Discret>Poids crus. Légumineuses et thon : poids égoutté.</Discret>
                  </View>
                ) : null}
              </View>
            );
          })}
        </>
      ) : (
        RAYONS.map((rayon, ri) => (
          <View key={rayon}>
            <Section>{rayon}</Section>
            {courses.filter((l) => l.rayon === ri).map((l) => {
              const coche = !!etat.coches[l.nom];
              return (
                <Pressable key={`${l.nom}${l.unite}`} accessibilityRole="checkbox" accessibilityState={{ checked: coche }} onPress={() => app.basculerCoche(l.nom)}>
                  <Ligne>
                    <Texte style={{ flex: 1, fontFamily: P.demi, textDecorationLine: coche ? 'line-through' : 'none', color: coche ? C.discret : C.nuit }}>{coche ? '✓ ' : ''}{l.nom}</Texte>
                    <Discret>{quantiteLisible(l.quantite, l.unite, true)}</Discret>
                  </Ligne>
                </Pressable>
              );
            })}
          </View>
        ))
      )}
      {etat.gouts ? <Bouton titre="Modifier mes goûts" variante="contour" onPress={regler} /> : null}
    </Ecran>
  );
}
