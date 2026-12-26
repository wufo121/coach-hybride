import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Titre } from '@/components/ui';
import { Avatar, AvatarSaute, Silhouette } from '@/components/ui/avatar/Avatar';
import { POSES } from '@/components/ui/avatar/poses';
import { C, SCENE, TEINTES } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { avatarAuHasard, CATALOGUE, nomDuChoix, pluriel, ravitosAllumes, ravitosPour, type Avatar as Choix, type Partie } from '@/core';
import { useApp } from '@/state/store';

type Rayon = { partie: Partie; titre: string; /** Le gros plan sur la pièce, ou `couleur` pour des pastilles. */ cadre: string };
const TETE = '-105 -362 210 210', VISAGE = '-68 -318 136 136', ENTIER = '-190 -372 380 380';
const RAYONS: { nom: string; rayons: Rayon[] }[] = [
  { nom: 'Visage', rayons: [
    { partie: 'peau', titre: 'Peau', cadre: 'couleur' }, { partie: 'corps', titre: 'Silhouette', cadre: ENTIER }, { partie: 'yeux', titre: 'Yeux', cadre: VISAGE }, { partie: 'iris', titre: 'Couleur des yeux', cadre: 'couleur' },
    { partie: 'sourcils', titre: 'Sourcils', cadre: VISAGE }, { partie: 'bouche', titre: 'Bouche', cadre: VISAGE }, { partie: 'barbe', titre: 'Barbe', cadre: VISAGE },
  ] },
  { nom: 'Cheveux', rayons: [{ partie: 'cheveux', titre: 'Couleur', cadre: 'couleur' }, { partie: 'coiffure', titre: 'Coiffure', cadre: TETE }] },
  { nom: 'Tête', rayons: [{ partie: 'tete', titre: 'Sur la tête', cadre: TETE }, { partie: 'tete_couleur', titre: 'Couleur', cadre: 'couleur' }, { partie: 'lunettes', titre: 'Lunettes', cadre: VISAGE }] },
  { nom: 'Haut', rayons: [{ partie: 'haut_couleur', titre: 'Couleur', cadre: 'couleur' }, { partie: 'haut', titre: 'Haut', cadre: '-90 -212 180 180' }] },
  { nom: 'Bas', rayons: [{ partie: 'bas_couleur', titre: 'Couleur', cadre: 'couleur' }, { partie: 'bas', titre: 'Bas', cadre: '-78 -136 156 156' }] },
  { nom: 'Chaussures', rayons: [{ partie: 'chaussures_couleur', titre: 'Couleur', cadre: 'couleur' }, { partie: 'chaussures', titre: 'Modèle', cadre: '-68 -106 136 136' }] },
  { nom: 'Extras', rayons: [{ partie: 'accessoire', titre: 'Accessoire', cadre: ENTIER }] },
];

/** La couleur d'une pastille. */
function teinte(partie: Partie, choix: string): string {
  const table: Record<string, string | readonly string[]> = partie === 'peau' ? TEINTES.peau : partie === 'cheveux' ? TEINTES.cheveux : partie === 'iris' ? TEINTES.iris : TEINTES.tissu;
  const t = table[choix];
  return typeof t === 'string' ? t : t[0];
}

/** L'atelier : l'avatar en haut, les pièces à choisir en bas. Chaque choix est gardé tout de suite. */
export function Atelier({ titre, haut, bas }: { titre?: string; haut?: number; bas: ReactNode }) {
  const { etat, casesParSemaine, modeDev, majAvatar } = useApp();
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const [rayon, setRayon] = useState(0);
  /** Une pièce pas encore gagnée : on peut l'essayer, pas la garder. */
  const [essai, setEssai] = useState<{ partie: Partie; choix: string } | null>(null);
  const [saut, setSaut] = useState(false);
  const ravitos = modeDev ? Infinity : etat.profil ? ravitosAllumes(casesParSemaine, etat.caseActuelle, etat.casesSautees) : 0;
  const avatar = etat.avatar;
  const montre = essai ? ({ ...avatar, [essai.partie]: essai.choix } as Choix) : avatar;

  const choisir = (partie: Partie, choix: string) => {
    if (ravitosPour(partie, choix) > ravitos) return setEssai({ partie, choix });
    setEssai(null);
    majAvatar({ ...avatar, [partie]: choix });
  };
  const largeur = Math.min(width, 560);
  const tuile = Math.floor((largeur - 40 - 20) / 3);
  const scene = Math.min(height * 0.4, 340);
  const taille = scene - (haut ?? top + 10) - (titre ? 34 : 0);

  return (
    <View style={{ flex: 1, backgroundColor: C.papier }}>
      <View style={[s.scene, { height: scene + 24, paddingTop: haut ?? top + 10 }]}>
        <View style={s.sol} />
        {titre ? <Titre taille={34}>{titre}</Titre> : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Faire sauter ton avatar" onPress={() => { setSaut(true); setTimeout(() => setSaut(false), 1300); }}>
          {saut ? <AvatarSaute taille={taille} avatar={montre} hauteur={10} /> : <Avatar taille={taille} avatar={montre} />}
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Un avatar au hasard" onPress={() => { setEssai(null); majAvatar(avatarAuHasard(Math.min(ravitos, 999))); }} style={({ pressed }) => [s.hasard, pressed && { opacity: 0.7 }]}>
          <Svg width={26} height={26} viewBox="0 0 24 24"><Path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" fill={C.accent} /><Path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke={C.blanc} strokeWidth={3.4} strokeLinecap="round" /></Svg>
        </Pressable>
        {essai ? <Text style={s.essai}>{nomDuChoix(essai.partie, essai.choix)} : à gagner avec {pluriel(ravitosPour(essai.partie, essai.choix), 'ravito')} allumé{ravitosPour(essai.partie, essai.choix) > 1 ? 's' : ''}</Text> : null}
      </View>

      <View style={s.feuille}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={s.onglets}>
          {RAYONS.map(({ nom }, i) => (
            <Pressable key={nom} accessibilityRole="tab" accessibilityState={{ selected: i === rayon }} onPress={() => { setRayon(i); setEssai(null); }} style={[s.onglet, i === rayon && { backgroundColor: C.nuit }]}>
              <Text style={[s.ongletTexte, i === rayon && { color: C.blanc }]}>{nom}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <ScrollView key={rayon} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 14, width: largeur, alignSelf: 'center' }}>
          {RAYONS[rayon].rayons.filter((r) => r.partie !== 'tete_couleur' || !['rien', 'laurier'].includes(montre.tete)).map(({ partie, titre: nom, cadre }) => (
            <View key={partie} style={{ gap: 8 }}>
              <Text style={s.titre}>{nom}</Text>
              <View style={s.grille}>
                {Object.keys(CATALOGUE[partie]).map((choix) => {
                  const actif = montre[partie] === choix;
                  const libelle = nomDuChoix(partie, choix);
                  const manque = ravitosPour(partie, choix) > ravitos;
                  if (cadre === 'couleur') {
                    return (
                      <Pressable key={choix} accessibilityRole="button" accessibilityLabel={`${nom} : ${libelle}`} accessibilityState={{ selected: actif }} onPress={() => choisir(partie, choix)} style={[s.anneau, actif && { borderColor: C.accent }]}>
                        <View style={[s.pastille, { backgroundColor: teinte(partie, choix) }]} />
                      </Pressable>
                    );
                  }
                  return (
                    <Pressable key={choix} accessibilityRole="button" accessibilityLabel={manque ? `${libelle}, à gagner` : libelle} accessibilityState={{ selected: actif }} onPress={() => choisir(partie, choix)}
                      style={[s.tuile, { width: tuile }, actif && { borderColor: C.accent, backgroundColor: C.papier }]}>
                      <View style={[s.gros, manque && !actif && { opacity: 0.45 }]}><Silhouette avatar={{ ...avatar, [partie]: choix } as Choix} pose={POSES.calme} taille={tuile - 22} cadre={cadre} /></View>
                      <Text numberOfLines={1} style={s.tuileTexte}>{libelle}</Text>
                      {manque ? <View style={s.cadenas}><Text style={s.cadenasTexte}>{pluriel(ravitosPour(partie, choix), 'ravito')}</Text></View> : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={[s.bas, { paddingBottom: Math.max(16, bottom + 8) }]}>{bas}</View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  scene: { backgroundColor: SCENE.atelier, alignItems: 'center', overflow: 'hidden' },
  sol: { position: 'absolute', left: '-20%', right: '-20%', bottom: -90, height: 170, borderRadius: 400, backgroundColor: SCENE.atelierSol },
  hasard: { position: 'absolute', right: 18, bottom: 40, width: 54, height: 54, borderRadius: 18, backgroundColor: C.blanc, alignItems: 'center', justifyContent: 'center' },
  essai: { position: 'absolute', bottom: 34, left: 20, right: 84, backgroundColor: C.nuit, color: C.blanc, borderRadius: 14, overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 10, fontFamily: P.gras, fontSize: 14.5, lineHeight: 19, textAlign: 'center' },
  feuille: { flex: 1, marginTop: -24, backgroundColor: C.papier, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  onglets: { gap: 6, paddingHorizontal: 16, paddingVertical: 14 },
  onglet: { minHeight: 44, borderRadius: 15, paddingHorizontal: 15, justifyContent: 'center', backgroundColor: C.craie },
  ongletTexte: { color: C.nuit, fontFamily: P.gras, fontSize: 15 },
  titre: { color: C.nuit, fontFamily: P.gras, fontSize: 16 },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  anneau: { width: 50, height: 50, borderRadius: 25, borderWidth: 4, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  pastille: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.ligne },
  tuile: { borderRadius: 20, borderWidth: 3, borderColor: C.craie, backgroundColor: C.craie, alignItems: 'center', paddingTop: 6, paddingBottom: 8, overflow: 'hidden' },
  gros: { borderRadius: 14, overflow: 'hidden' },
  tuileTexte: { color: C.nuit, fontFamily: P.demi, fontSize: 13, marginTop: 2, paddingHorizontal: 4 },
  cadenas: { position: 'absolute', top: 6, right: 6, backgroundColor: C.nuit, borderRadius: 9, paddingHorizontal: 7, paddingVertical: 3 },
  cadenasTexte: { color: C.blanc, fontFamily: P.gras, fontSize: 11.5 },
  bas: { paddingHorizontal: 20, paddingTop: 12, gap: 10, borderTopWidth: 1, borderColor: C.ligne },
});
