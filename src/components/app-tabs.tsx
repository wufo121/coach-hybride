import { NativeTabs } from 'expo-router/native-tabs';

import { C } from '@/constants/couleurs';
import { P } from '@/constants/polices';

const ONGLETS = [
  { nom: 'index', titre: 'Parcours', sf: 'figure.run', md: 'directions_run' },
  { nom: 'repas', titre: 'Repas', sf: 'fork.knife', md: 'restaurant' },
  { nom: 'moi', titre: 'Moi', sf: 'person.fill', md: 'person' },
] as const;

/** La barre d'onglets native (iPhone et Android). */
export default function AppTabs() {
  return (
    <NativeTabs backgroundColor={C.papier} indicatorColor={C.craie} iconColor={{ default: C.discret, selected: C.accent }} labelStyle={{ default: { color: C.discret, fontFamily: P.demi }, selected: { color: C.nuit, fontFamily: P.gras } }}>
      {ONGLETS.map((o) => (
        <NativeTabs.Trigger key={o.nom} name={o.nom}>
          <NativeTabs.Trigger.Label>{o.titre}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={o.sf} md={o.md} />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
