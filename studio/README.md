# Le studio

Toutes les images du parcours et des séances sont dessinées ici, par du code : il écrit un dessin SVG, puis `sharp` le transforme en `.webp`. Rien n'est fait à la main, donc tout se modifie : une couleur, un arbre, un immeuble.

| Fichier | Contenu |
| --- | --- |
| `crayon.cjs` | Les formes de base, et l'enregistrement des images |
| `objets.cjs` | Les objets des décors : arbres, immeubles, palmiers, chalet, tribunes… |
| `mondes.cjs` | Les 6 décors du parcours, en deux versions chacun |
| `parcours.cjs` | Le ravito, la ville-étape, la borne, le fanion, le panneau, le cadeau, les nuages |
| `scenes.cjs` | Les décors de séance, la barre et ses disques, les rangs, l'icône de l'app |

## Refaire les images

```
cd studio
npm install
node dessiner.cjs            # tout, en quelques secondes
node dessiner.cjs mondes     # une seule partie : mondes, parcours ou scenes
```

La taille des décors et la courbe de la route sont aussi écrites dans `src/features/carte/geometrie.ts` : si tu changes l'un, change l'autre.

L'avatar n'est pas ici : il change selon les choix de chacun, donc l'app le dessine en direct (`src/components/ui/avatar/`).
