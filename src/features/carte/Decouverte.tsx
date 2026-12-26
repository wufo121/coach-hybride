import { Image } from 'expo-image';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { Bouton, Discret, Titre } from '@/components/ui';
import { AvatarSaute } from '@/components/ui/avatar/Avatar';
import { C, LUMIERES } from '@/constants/couleurs';
import { MONDES } from '@/constants/images';
import { P } from '@/constants/polices';
import { decrireDecor } from '@/core';

/** Un décor dans un rond. `cachee` : pas encore découvert, on devine seulement ses couleurs. */
export function Vignette({ decor, taille, cachee = false }: { decor: number; taille: number; cachee?: boolean }) {
  // L'image fait 10 × 17 unités ; on montre le milieu, sans le haut transparent.
  const largeur = taille * 1.5;
  const { paysage, lumiere, nom } = decrireDecor(decor);
  const teinte = LUMIERES[lumiere];
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={cachee ? 'Décor à découvrir' : nom} style={[s.rond, { width: taille, height: taille, borderRadius: taille / 2, borderWidth: Math.max(3, taille * 0.045) }]}>
      <Image source={MONDES[paysage][0]} blurRadius={cachee ? 6 : 0} contentFit="fill" style={{ position: 'absolute', left: -0.38 * taille, top: -0.78 * taille, width: largeur, height: largeur * 1.7 }} />
      {teinte ? <View style={[StyleSheet.absoluteFill, { backgroundColor: teinte.teinte, opacity: teinte.force }]} /> : null}
      {cachee ? <View style={s.voile}><Text style={[s.mystere, { fontSize: taille * 0.72, lineHeight: taille * 0.72 }]}>?</Text></View> : null}
    </View>
  );
}

/** On vient d'entrer dans un nouveau décor. */
export function NouveauDecor({ decor, fermer }: { decor: number; fermer: () => void }) {
  return (
    <Modal transparent animationType="fade" onRequestClose={fermer}><View style={s.fond}>
      <View style={s.carte}>
        <View style={{ height: 230, alignItems: 'center', justifyContent: 'flex-end' }}>
          <View style={{ position: 'absolute', top: 0 }}><Vignette decor={decor} taille={230} /></View>
          <View style={{ marginBottom: -4 }}><AvatarSaute taille={170} hauteur={16} /></View>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Discret>Nouveau décor</Discret>
          <Titre taille={44} style={{ textAlign: 'center' }}>{decrireDecor(decor).nom}</Titre>
        </View>
        <Bouton titre="C'est parti" onPress={fermer} />
      </View>
    </View></Modal>
  );
}

const s = StyleSheet.create({
  rond: { overflow: 'hidden', borderColor: C.blanc, backgroundColor: C.craie },
  voile: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(21, 20, 58, 0.34)', alignItems: 'center', justifyContent: 'center' },
  mystere: { color: C.blanc, fontFamily: P.noir },
  fond: { flex: 1, backgroundColor: 'rgba(21, 20, 58, 0.6)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  carte: { width: '100%', maxWidth: 380, backgroundColor: C.papier, borderRadius: 32, padding: 22, gap: 14 },
});
