import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { Bouton, Texte } from '@/components/ui';
import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';
import { useApp } from '@/state/store';

/** Formulaire e-mail + mot de passe. `creation` : propose aussi de créer un compte. */
export function Connexion({ creation = false }: { creation?: boolean }) {
  const app = useApp();
  const [email, setEmail] = useState(app.etat.email ?? '');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const inactif = enCours || motDePasse.length < 8 || !email.includes('@');

  const connecter = async (nouveau: boolean) => {
    setEnCours(true);
    setErreur(await app.seConnecter(email.trim(), motDePasse, nouveau));
    setEnCours(false);
  };

  return (
    <>
      <TextInput style={s.champ} placeholder="E-mail" placeholderTextColor={C.discret} autoCapitalize="none" autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput style={s.champ} placeholder="Mot de passe (8 caractères min.)" placeholderTextColor={C.discret} secureTextEntry value={motDePasse} onChangeText={setMotDePasse} />
      {erreur ? <Texte style={{ fontFamily: P.gras }}>⚠ {erreur}</Texte> : null}
      {creation ? <Bouton titre="Créer mon compte" inactif={inactif} onPress={() => connecter(true)} /> : null}
      <Bouton titre={creation ? "J'ai déjà un compte" : 'Me connecter'} variante={creation ? 'contour' : 'accent'} inactif={inactif} onPress={() => connecter(false)} />
    </>
  );
}

const s = StyleSheet.create({
  champ: { minHeight: 54, borderRadius: 18, backgroundColor: C.mousse, color: C.foret, fontSize: 16, paddingHorizontal: 20 },
});
