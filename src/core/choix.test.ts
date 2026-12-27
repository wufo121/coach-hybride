// @ts-expect-error : Node n'est pas typé dans l'app, seul ce test s'en sert
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { AIME, AIME_PAS, DESSIN, LIEUX, MATERIEL, REGIMES, SANS } from './choix';

const images = readFileSync('src/constants/images.ts', 'utf-8');

describe('choix en images', () => {
  it('donne à chaque choix un dessin qui existe et qui est listé dans images.ts', () => {
    for (const choix of [...LIEUX, ...MATERIEL, ...REGIMES, ...AIME, ...AIME_PAS, ...SANS]) {
      const fichier = `assets/images/rendus/icone-${DESSIN[choix]}.webp`;
      expect(existsSync(fichier), choix).toBe(true);
      expect(images, choix).toContain(`@/${fichier}`);
    }
  });

  it('ne donne jamais le même dessin à deux choix différents', () => {
    expect(new Set(Object.values(DESSIN)).size).toBe(Object.keys(DESSIN).length);
  });
});
