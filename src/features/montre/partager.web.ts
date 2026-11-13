/** Web : télécharge le fichier dans le dossier Téléchargements de l'ordinateur. */
export async function partagerFichier(nom: string, octets: Uint8Array): Promise<void> {
  const url = URL.createObjectURL(new Blob([octets as BlobPart], { type: 'application/octet-stream' }));
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nom;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
