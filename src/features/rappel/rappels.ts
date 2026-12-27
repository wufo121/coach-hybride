import { Platform } from 'react-native';

// Le rappel quotidien : une notification locale, programmée sur le téléphone. Aucun serveur, aucune donnée envoyée.
// La bibliothèque n'est chargée qu'au moment de s'en servir.

export const rappelsDisponibles = true;
const CANAL = 'rappel';

/** Programme le rappel chaque jour à `heure`. Renvoie faux si la personne refuse les notifications. */
export async function programmerRappel(heure: number): Promise<boolean> {
  const N = await import('expo-notifications');
  // Android 13 et plus : le canal doit exister avant de demander l'autorisation.
  if (Platform.OS === 'android') await N.setNotificationChannelAsync(CANAL, { name: 'Rappel du jour', importance: N.AndroidImportance.DEFAULT });
  const actuelle = await N.getPermissionsAsync();
  const permission = actuelle.granted ? actuelle : await N.requestPermissionsAsync();
  if (!permission.granted) return false;
  await N.cancelAllScheduledNotificationsAsync();
  await N.scheduleNotificationAsync({
    content: { title: 'Comment tu te sens ?', body: '4 questions, et ta séance s\'adapte à ta forme du jour.' },
    trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour: heure, minute: 0, channelId: CANAL },
  });
  return true;
}

export async function annulerRappel(): Promise<void> {
  const N = await import('expo-notifications');
  await N.cancelAllScheduledNotificationsAsync();
}
