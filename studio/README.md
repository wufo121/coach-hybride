# Le studio

Toutes les images 3D de l'app sont fabriquées ici, par du code Python qui pilote Blender. Rien n'est dessiné à la main, donc tout se modifie : une couleur, une pose de Kilo, un objet du décor.

| Fichier | Contenu |
| --- | --- |
| `kit.py` | Les matières, les formes de base, la lumière et la caméra |
| `kilo.py` | Kilo, ses poses, sa foulée et son développé |
| `mondes.py` | Les 6 mondes du parcours, un module de circuit chacun |
| `scenes.py` | Les cases, le ravito, l'arche, les décors de séance, les disques des rangs, l'icône |
| `exporter.py` | Convertit les rendus en `.webp` dans `assets/images/rendus/` |

## Refaire les images

Il faut Python 3.13. Pas besoin d'installer Blender : le paquet `bpy` le contient (environ 400 Mo).

```
python -m venv studio/.venv
studio/.venv/Scripts/pip install bpy==5.3.1 pillow
studio/.venv/Scripts/python studio/mondes.py 3        # un seul monde (0 à 5), sans numéro : tous
studio/.venv/Scripts/python studio/scenes.py poses    # une seule partie, sans nom : tout
studio/.venv/Scripts/python studio/exporter.py
```

Avant, choisis où ranger les rendus avec la variable `SORTIE` (un dossier). Pour un essai rapide : `ECHELLE=0.4` et `QUALITE=20`.

La taille des modules et la courbe de la piste sont aussi écrites dans `src/features/carte/geometrie.ts` : si tu changes l'un, change l'autre.
