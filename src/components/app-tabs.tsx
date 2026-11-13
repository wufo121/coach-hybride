import { NativeTabs } from 'expo-router/native-tabs';

import { C } from '@/constants/couleurs';

const ONGLETS = [
  { nom: 'index', titre: "Aujourd'hui", sf: 'sun.max.fill', md: 'today' },
  { nom: 'carte', titre: 'Carte', sf: 'map.fill', md: 'map' },
  { nom: 'repas', titre: 'Repas', sf: 'fork.knife', md: 'restaurant' },
  { nom: 'progres', titre: 'Progrès', sf: 'chart.bar.fill', md: 'bar_chart' },
  { nom: 'profil', titre: 'Profil', sf: 'person.fill', md: 'person' },
] as const;

/** La barre d'onglets native (iPhone et Android). */
export default function AppTabs() {
  return (
    <NativeTabs backgroundColor={C.encre} indicatorColor={C.encre2} labelStyle={{ selected: { color: C.ivoire } }}>
      {ONGLETS.map((o) => (
        <NativeTabs.Trigger key={o.nom} name={o.nom}>
          <NativeTabs.Trigger.Label>{o.titre}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={o.sf} md={o.md} />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
