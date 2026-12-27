import type { Forme } from './dessin';
import type { Objet } from './gestes';

// Le matériel des exercices, dessiné dans le même repère que l'avatar. Aplats de couleur, sans contour.

const FER = '#2A2A55', ACIER = '#C6CBE6', FLUO = '#D9F24B', CORAIL = '#FF6B4A', BOIS = '#7D86C9';
const rond = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const bloc = (x: number, y: number, l: number, h: number) => `M${x} ${y}h${l}v${h}h${-l}Z`;
const plein = (d: string, f: string): Forme => ({ d, f });
const trait = (d: string, t: string, l: number): Forme => ({ d, t, l });

export function dessinerObjet(o: Objet): Forme[] {
  if (o.forme === 'corde') return [trait(`M${o.de[0]} ${o.de[1]}L${o.a[0]} ${o.a[1]}`, FER, 5)];
  const [x, y] = o.en;
  switch (o.forme) {
    case 'disque': return [plein(rond(x, y, 42), CORAIL), plein(rond(x, y, 27), '#DE4A2C'), plein(rond(x, y, 9), ACIER)];
    case 'haltere': return [trait(`M${x - 20} ${y}H${x + 20}`, ACIER, 9), trait(`M${x - 22} ${y - 13}V${y + 13}M${x + 22} ${y - 13}V${y + 13}`, CORAIL, 15)];
    case 'kettlebell': return [trait(`M${x - 13} ${y + 14}Q${x - 15} ${y - 5} ${x} ${y - 5}Q${x + 15} ${y - 5} ${x + 13} ${y + 14}`, ACIER, 8), plein(rond(x, y + 28, 23), CORAIL), plein(rond(x - 7, y + 21, 6), '#FF9A82')];
    case 'balle': return [plein(rond(x, y, 32), FER), trait(`M${x - 30} ${y}Q${x} ${y + 14} ${x + 30} ${y}`, FLUO, 6)];
    case 'barre': return [trait(`M${x - 178} ${y}H${x + 178}`, ACIER, 9), trait(`M${x - 142} ${y - 40}V${y + 40}M${x + 142} ${y - 40}V${y + 40}`, CORAIL, 17), trait(`M${x - 160} ${y - 27}V${y + 27}M${x + 160} ${y - 27}V${y + 27}`, FER, 13)];
    case 'traineau': return [plein(bloc(x - 46, y - 16, 136, 14), FER), trait(`M${x - 40} ${y - 14}V${y - 142}`, FER, 10), plein(bloc(x - 14, y - 44, 82, 28), CORAIL), plein(bloc(x - 14, y - 74, 82, 28), FLUO)];
    case 'banc': return [trait(`M${x - 74} ${y + 10}V-4M${x + 62} ${y + 10}V-4`, FER, 11), plein(bloc(x - 108, y, 196, 20), BOIS)];
    case 'portique': return [trait(`M${x - 186} 0V${y}H${x + 186}V0`, FER, 13)];
    case 'rail': return [trait(`M-150 ${y}H160`, FER, 11), trait(`M150 ${y}V-100`, FER, 13), plein(rond(150, -84, 30), CORAIL), plein(rond(150, -84, 12), FER)];
  }
}
