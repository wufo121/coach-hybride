import { usePathname } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type PressableProps } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { C } from '@/constants/couleurs';

// La barre d'onglets du web (aperçu sur PC) : flottante en bas, icônes dessinées,
// une pastille bleue glisse sous l'onglet actif. Sur téléphone, c'est la barre native (app-tabs.tsx).

type Icone = (couleur: string) => React.ReactNode;
const trait = { strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };

const ICONES: Record<string, Icone> = {
  home: (c) => (
    <>
      <Circle cx={12} cy={12} r={4.2} stroke={c} {...trait} />
      <Path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke={c} {...trait} />
    </>
  ),
  carte: (c) => <Path d="M3 6.5l6-3 6 3 6-3v14l-6 3-6-3-6 3zM9 3.5v14M15 6.5v14" stroke={c} {...trait} />,
  repas: (c) => <Path d="M6 3v6.5a2 2 0 0 0 4 0V3M8 11.5V21M8 3v5M17.5 21V3c-2.5 1.8-3.5 5-3.5 8.5h3.5" stroke={c} {...trait} />,
  progres: (c) => <Path d="M5 20v-7M12 20V5M19 20v-10M3 20.5h18" stroke={c} {...trait} />,
  profil: (c) => (
    <>
      <Circle cx={12} cy={8} r={4} stroke={c} {...trait} />
      <Path d="M4.5 20.5c1.4-3.9 4.3-5.8 7.5-5.8s6.1 1.9 7.5 5.8" stroke={c} {...trait} />
    </>
  ),
};

const ONGLETS = [
  { name: 'home', href: '/', titre: "Aujourd'hui" },
  { name: 'carte', href: '/carte', titre: 'Carte' },
  { name: 'repas', href: '/repas', titre: 'Repas' },
  { name: 'progres', href: '/progres', titre: 'Progrès' },
  { name: 'profil', href: '/profil', titre: 'Profil' },
] as const;

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <Barre>
          {ONGLETS.map((o) => (
            <TabTrigger key={o.name} name={o.name} href={o.href} asChild>
              <Onglet nom={o.name} titre={o.titre} />
            </TabTrigger>
          ))}
        </Barre>
      </TabList>
    </Tabs>
  );
}

/** Un onglet : l'icône (qui grossit un peu quand il est actif) et son nom. */
function Onglet({ nom, titre, isFocused, ...props }: TabTriggerSlotProps & { nom: string; titre: string }) {
  const actif = useRef(new Animated.Value(isFocused ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(actif, { toValue: isFocused ? 1 : 0, useNativeDriver: false, friction: 7 }).start();
  }, [isFocused, actif]);
  const couleur = isFocused ? C.blanc : C.discretSombre;
  return (
    <Pressable {...(props as PressableProps)} accessibilityRole="tab" accessibilityLabel={titre} style={({ pressed }) => [s.onglet, pressed && { opacity: 0.6 }]}>
      <Animated.View style={{ transform: [{ scale: actif.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }, { translateY: actif.interpolate({ inputRange: [0, 1], outputRange: [0, -1] }) }] }}>
        <Svg width={24} height={24} viewBox="0 0 24 24">{ICONES[nom](couleur)}</Svg>
      </Animated.View>
      <Text numberOfLines={1} style={[s.titre, { color: couleur, fontWeight: isFocused ? '800' : '600' }]}>{titre}</Text>
    </Pressable>
  );
}

/** La barre flottante et la pastille qui glisse sous l'onglet actif. */
function Barre({ children, ...props }: { children: React.ReactNode }) {
  const chemin = usePathname();
  const index = Math.max(0, ONGLETS.findIndex((o) => (o.href === '/' ? chemin === '/' : chemin.startsWith(o.href))));
  const [largeur, setLargeur] = useState(0);
  const pas = largeur / ONGLETS.length;
  const x = useRef(new Animated.Value(0)).current;
  const premier = useRef(true);
  useEffect(() => {
    if (!largeur) return;
    if (premier.current) { x.setValue(index * pas); premier.current = false; return; }
    Animated.timing(x, { toValue: index * pas, duration: 320, easing: Easing.out(Easing.back(1.4)), useNativeDriver: false }).start();
  }, [index, pas, largeur, x]);

  return (
    <View {...props} pointerEvents="box-none" style={s.conteneur}>
      <View style={s.barre} onLayout={(e) => setLargeur(e.nativeEvent.layout.width - 2 * MARGE)}>
        {largeur ? <Animated.View style={[s.pastille, { width: pas - 8, transform: [{ translateX: x }] }]} /> : null}
        {children}
      </View>
    </View>
  );
}

const MARGE = 6;

const s = StyleSheet.create({
  conteneur: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 12, paddingBottom: 14, alignItems: 'center' },
  barre: {
    flexDirection: 'row', width: '100%', maxWidth: 460, paddingHorizontal: MARGE, paddingVertical: 6,
    backgroundColor: 'rgba(28,30,36,0.92)', borderRadius: 26, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 8 },
    // Effet verre dépoli sur le web.
    backdropFilter: 'blur(14px)',
  } as object,
  pastille: { position: 'absolute', left: MARGE + 4, top: 6, bottom: 6, borderRadius: 20, backgroundColor: C.accent },
  onglet: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingVertical: 6, zIndex: 1 },
  titre: { fontSize: 11, letterSpacing: 0.2 },
});
