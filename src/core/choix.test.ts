// @ts-expect-error : Node n'est pas typé dans l'app, seul ce test s'en sert
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { DESSIN, REPERES } from './choix';

const images = readFileSync('src/constants/images.ts', 'utf-8');

describe('choix en images', () => {
  it('donne à chaque choix un dessin qui existe et qui est listé dans images.ts', () => {
    // Que chaque choix proposé soit dans DESSIN, c'est TypeScript qui le garantit (« satisfies » dans choix.ts).
    for (const dessin of [...Object.values(DESSIN), ...REPERES]) {
      const fichier = `assets/images/rendus/icone-${dessin}.webp`;
      expect(existsSync(fichier), dessin).toBe(true);
      expect(images, dessin).toContain(`@/${fichier}`);
    }
  });

  it('ne donne jamais le même dessin à deux choix différents', () => {
    expect(new Set(Object.values(DESSIN)).size).toBe(Object.keys(DESSIN).length);
  });
});
