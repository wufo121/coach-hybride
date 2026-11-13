import Svg, { Path, Polygon } from 'react-native-svg';

import { RANGS } from '@/constants/couleurs';

/**
 * L'emblème d'un rang : un écusson à la couleur du palier, une montagne blanche,
 * et 1 à 3 chevrons pour la division (une étoile pour Légende).
 */
export function Embleme({ palier, division, taille = 64 }: { palier: number; division: string | null; taille?: number }) {
  const [couleur, ombre] = RANGS[Math.min(palier, RANGS.length - 1)];
  const chevrons = division === 'III' ? 3 : division === 'II' ? 2 : division === 'I' ? 1 : 0;
  return (
    <Svg width={taille} height={taille * 1.15} viewBox="0 0 100 115" accessibilityLabel="Emblème du rang">
      {/* Écusson : face claire à gauche, ombre à droite, comme le décor de la carte. */}
      <Path d="M50 4 L92 20 L88 70 Q80 96 50 111 Q20 96 12 70 L8 20 Z" fill={ombre} />
      <Path d="M50 4 L8 20 L12 70 Q20 96 50 111 Z" fill={couleur} />
      <Path d="M50 14 L82 26 L79 68 Q72 89 50 101 Q28 89 21 68 L18 26 Z" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
      {/* Montagne */}
      <Path d="M24 66 L42 38 L50 50 L58 40 L76 66 Z" fill="#FFFFFF" />
      <Path d="M42 38 L36 48 L42 46 L46 52 L50 50 Z" fill={ombre} opacity={0.35} />
      {chevrons
        ? Array.from({ length: chevrons }, (_, i) => (
          <Path key={i} d={`M36 ${76 + i * 8} L50 ${83 + i * 8} L64 ${76 + i * 8}`} stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        ))
        : <Polygon points="50,72 54,81 64,82 56,88 59,97 50,92 41,97 44,88 36,82 46,81" fill="#FFFFFF" />}
    </Svg>
  );
}
