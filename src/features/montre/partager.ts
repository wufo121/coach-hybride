import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Téléphone : écrit le fichier dans le cache, puis ouvre le menu de partage (mail, Drive, ordinateur…). */
export async function partagerFichier(nom: string, octets: Uint8Array): Promise<void> {
  const fichier = new File(Paths.cache, nom);
  fichier.create({ overwrite: true });
  await fichier.write(octets);
  await Sharing.shareAsync(fichier.uri, { mimeType: 'application/octet-stream', dialogTitle: 'Envoyer la séance' });
}
