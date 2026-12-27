# Le studio

Toutes les images du parcours et des séances sont dessinées ici, par du code : il écrit un dessin SVG, puis `sharp` le transforme en `.webp`. Rien n'est fait à la main, donc tout se modifie : une couleur, un arbre, un immeuble.

| Fichier | Contenu |
| --- | --- |
| `crayon.cjs` | Les formes de base, et l'enregistrement des images |
| `objets.cjs` | Les objets des décors : arbres, immeubles, palmiers, chalet, tribunes… |
| `mondes.cjs` | La fresque du parcours : 12 bandes de 100 bornes sans raccord (2 par décor), ce qui bouge dessus, et `src/constants/fresque.json` (où poser ce qui bouge, couleurs du sol) |
| `parcours.cjs` | Le ravito, la ville-étape, les bornes, le cadeau, les nuages |
| `scenes.cjs` | Les décors de séance, la barre et ses disques, les rangs, l'icône de l'app |
| `icones.cjs`, `icones-profil.cjs` | Les icônes à toucher : lieu, matériel, régime, aliments ; puis zones du corps, courses, objectifs, mesures (quel mot a quel dessin : `src/core/choix.ts`) |

## Refaire les images

```
cd studio
npm install
node dessiner.cjs            # tout, en quelques secondes
node dessiner.cjs mondes     # une seule partie : mondes, parcours, scenes ou icones
```

La taille des bandes et la courbe de la route sont aussi écrites dans `src/features/carte/geometrie.ts` : si tu changes l'un, change l'autre.

L'avatar n'est pas ici : il change selon les choix de chacun, donc l'app le dessine en direct (`src/components/ui/avatar/`).
