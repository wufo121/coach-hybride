import { Modal } from 'react-native';

import { Bouton, Discret, Ecran, Section, Texte, Titre } from '@/components/ui';

/**
 * Politique de confidentialité, version provisoire : elle décrit ce que l'app fait vraiment aujourd'hui.
 * Avant la mise en ligne : compléter le responsable et le contact, puis faire relire (voir ETAPES.md, étape RGPD).
 */
const PARTIES: { titre: string; textes: string[] }[] = [
  { titre: 'Ce qu\'on te demande', textes: [
    'Ton profil : prénom, âge, sexe, taille, poids, poids visé, zones sensibles, niveau, objectifs, matériel.',
    'Chaque matin, si tu réponds au check-in : sommeil, courbatures, douleur et sa zone, stress.',
    'Tes séances : date, durée, difficulté, distance, dénivelé, séries et charges.',
    'Si tu crées un compte : ton e-mail et ton mot de passe, enregistré sous une forme illisible.',
  ] },
  { titre: 'À quoi ça sert', textes: [
    'Calculer tes allures, tes charges, tes repas et ton feu du jour. Rien d\'autre : pas de publicité, pas de revente.',
    'Le poids, les douleurs, le sommeil et les zones sensibles sont des données de santé. On les utilise seulement avec ton accord.',
  ] },
  { titre: 'Où elles sont', textes: [
    'Sans compte, elles restent dans l\'app, sur ton appareil.',
    'Avec un compte, elles sont enregistrées sur un serveur situé dans l\'Union européenne.',
  ] },
  { titre: 'Tes droits', textes: [
    'Tu peux retirer ton accord à tout moment : Moi, Profil et réglages, puis « Supprimer mon compte et mes données ». L\'effacement est immédiat.',
    'Tu peux aussi demander une copie de tes données, ou les faire corriger. En cas de problème, tu peux saisir la CNIL (cnil.fr).',
  ] },
  { titre: 'Qui est responsable', textes: ['À compléter avant la mise en ligne : nom du responsable et adresse de contact.'] },
];

export function Politique({ fermer }: { fermer: () => void }) {
  return (
    <Modal animationType="slide" onRequestClose={fermer}>
      <Ecran>
        <Titre>Confidentialité</Titre>
        <Discret>Version provisoire, à faire relire avant la mise en ligne.</Discret>
        {PARTIES.flatMap(({ titre, textes }) => [
          <Section key={titre}>{titre}</Section>,
          ...textes.map((t) => <Texte key={t}>{t}</Texte>),
        ])}
        <Bouton titre="Fermer" onPress={fermer} />
      </Ecran>
    </Modal>
  );
}
