# Coach Hybride

App mobile de coaching pour athlètes hybrides (force + course), avec son backend. Ce dossier s'ouvre tel quel dans VS Code.

## Installer (une seule fois)

Il te faut [Node.js](https://nodejs.org) **22 ou plus**, [Python](https://www.python.org) **3.11 ou plus**, et l'app **Expo Go** sur ton téléphone.

Dans le terminal de VS Code, à la racine du projet :

```powershell
npm install
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
cd ..
```

Puis crée les fichiers de réglages (ils ne vont jamais sur GitHub) :

- `.env.dev` et `.env.prod` à la racine : copie `.env.example` et suis les commentaires.
- `backend/.env.prod` : l'adresse de la base Neon et la clé secrète (voir `backend/.env.example`).

## Lancer en mode dev (tous les jours)

Le mode dev, c'est ton terrain de jeu : base SQLite sur ton PC (`backend/coach-dev.db`), routes de test, badge **DEV** en haut de l'écran. Tu peux tout casser.

Ouvre **deux terminaux** dans VS Code (bouton **+** du panneau Terminal) :

| Terminal | Commande | Ce que ça lance |
| --- | --- | --- |
| 1 | `npm run backend` | Le back : http://localhost:8000 (routes testables sur http://localhost:8000/docs) |
| 2 | `npm run dev` | Le front : QR code à scanner avec Expo Go |

Pour ouvrir l'app **dans le navigateur de ton PC** plutôt que sur le téléphone : `npm run dev -- --web`, ou appuie sur `w` dans le terminal 2.

Pour une **vraie vue mobile** sur le PC : une fois le front lancé avec `--web`, ouvre un troisième terminal et tape `npm run mobile`. Chrome s'ouvre dans une fenêtre de la taille d'un iPhone (390 × 844), sans barre d'adresse, avec le tactile simulé. Ta fenêtre Chrome habituelle n'est pas touchée.

Ce que le mode dev ajoute dans l'app :
- **Parcours** : toute la route est visible, sans nuages. Touche la bulle blanche ou ton avatar pour faire l'effort suivant tout de suite, sans check-in ni limite par jour ou par semaine.
- **Moi > Progrès et records** : bouton « Dev : remplir 4 semaines de données » pour voir le graphique, le rythme, les records et l'historique remplis.

Outils de test, sur http://localhost:8000/docs, section « Dev » :
- `POST /dev/peupler` crée un compte de démo (`demo@coach.dev` / `motdepasse123`) avec 4 semaines de données.
- `POST /dev/reinitialiser` vide toute la base de dev.

## Lancer en mode prod

Le mode prod utilise la vraie base (Neon, PostgreSQL). Les routes de test n'existent pas, et le backend refuse de démarrer si la base ou la clé secrète ne conviennent pas.

| Terminal | Commande | Ce que ça lance |
| --- | --- | --- |
| 1 | `npm run backend:prod` | Le back sur ton PC, branché sur la base Neon |
| 2 | `npm run dev` | Le front, branché sur ce back |

Quand le backend sera en ligne (Render, Railway…) : mets son adresse dans `.env.prod` (`EXPO_PUBLIC_API_URL=https://…`), puis lance seulement `npm run prod`. Plus besoin du terminal 1.

**Attention** : en prod, ce que tu fais dans l'app écrit dans la vraie base. Pour tester, reste en dev.

## Passer de dev à prod

`npm run dev` et `npm run prod` copient `.env.dev` ou `.env.prod` dans `.env`, puis lancent Expo en vidant son cache (sinon l'app garderait l'ancienne adresse). Arrête Expo (`Ctrl + C`) et relance l'autre commande : c'est tout.

| | Dev | Prod |
| --- | --- | --- |
| Back | `npm run backend` | `npm run backend:prod` (ou l'hébergeur) |
| Front | `npm run dev` | `npm run prod` |
| Base | SQLite, `backend/coach-dev.db` | PostgreSQL sur Neon |
| Routes `/dev` | Oui | Non |
| Badge DEV | Oui | Non |
| Route sans nuages, séances enchaînées, données de démo | Oui | Non (une séance du plan par jour, les séances de la semaine au plus) |

## Le plan et le grand voyage

- **La route** est sans fin et se mesure en bornes. On ne repart jamais du début. Règles : `src/core/voyage.ts`.
- **Avancer** : une semaine tenue vaut 100 bornes, quel que soit le nombre de séances choisi. Chaque séance en vaut une part égale (5 séances par semaine : 20 bornes chacune). Ni la durée ni la difficulté ne changent la distance, et la semaine est plafonnée : en faire plus ne fait pas avancer plus vite.
- **Objectif** : c'est une ville-étape, à 100 bornes par semaine de délai. Une fois atteinte, elle reste sur la route et le prochain objectif part de là. Le lendemain de la course, sa ville est posée là où tu es, même s'il restait de la route. Le jeton jaune en haut à droite donne la distance (le toucher ouvre les objectifs).
- **Ravitos** : un ravito de bienvenue à la borne 25, soit dès la première ou la deuxième séance, puis un toutes les 100 bornes. **Décors** : un nouveau toutes les 200 (parc, ville, plage, forêt, neige, stade). Quand on retrouve un décor, la lumière a changé (couchant, nuit, aube). Le suivant reste caché dans les nuages.
- **Avatar** : tout est libre dès le départ, sauf 10 pièces qui se gagnent aux ravitos. Règles : `src/core/avatar.ts`.
- **Le plan** : si tu choisis 5 séances, la semaine a exactement 5 séances, course et renfo compris, une par jour. Le lien « Ma semaine » les montre toutes, réparties sur les jours qui restent.
- **Course + renfo** selon le profil (objectif course, objectifs en parallèle, matériel). La semaine commence par du facile, et la séance longue ou Hyrox vient en dernier.
- **Garde-fous** : une séance du plan par jour, et pas plus que les séances prévues dans la semaine. Pas de rattrapage : la route repart lundi. Règles : `src/core/rythme.ts`.
- **Quand on ne peut pas** (bouton « Je ne peux pas » sous la séance du jour) :
  - Pas le temps : version courte (moins de la moitié du temps), elle fait avancer autant.
  - Fatigué : récup de 20 min, elle fait avancer autant (une par jour) et la séance prévue attend.
  - Malade, blessé, en voyage : pause de 3, 7 ou 14 jours (plan et série gelés), puis une semaine de reprise à 70 %.
  - Pas envie : aucune pression, la route attend.
- **Feu rouge** : récup proposée (repos complet en cas de douleur), la séance attend.
- **Douleur** : l'app garde la zone en mémoire et demande des nouvelles le lendemain (« Et ton genou ? »). Quand la douleur s'en va, la reprise est progressive et le feu reste orange jusqu'à 3 check-ins sans douleur. Si elle dure 3 jours, l'app conseille de voir un professionnel de santé. Règles : `src/core/douleur.ts`.
- **Retour après une absence** : dès 3 jours sans séance, l'app souhaite un bon retour et allège les premières séances. Règles : `src/core/journee.ts`.
- **Premier jour** : la première séance est montrée tout de suite, avec une séance découverte de 10 min pour ceux qui préfèrent commencer petit. Le rappel du jour (heure au choix) n'est proposé qu'après la première séance. Il est programmé sur le téléphone, sans serveur.
- **Bilan de la semaine** : propose un jour de moins si on fait moins de la moitié du plan 2 semaines de suite, et prévient si la course est trop proche pour le rythme réel. Il propose, il n'impose jamais. Règles dans `src/core/aleas.ts`.
- **Sauter une séance** (« Je ne peux pas » ou feu rouge) : le plan passe à la suivante, sans points et sans avancer. Rien de ce qui est gagné n'est perdu.
- **Comptes d'avant** (progression en cases) : à l'ouverture, une semaine de cases devient 100 bornes et les objectifs suivent (`src/state/relecture.ts`).
- **Points d'effort** : 4 points par minute prévue, si la difficulté ressentie correspond à celle de la séance. Forcer sur une sortie facile rapporte moins que la faire facile. La **charge** (minutes × difficulté) est un autre nombre : elle sert à surveiller le rythme, pas à gagner des rangs. Règles : `src/core/effort.ts`.
- **Rangs** : les points d'effort font changer la matière du disque : Gomme, Fonte, Acier, Bronze, Argent, Or (divisions I, II, III), puis Légende. Ils ne se perdent jamais. L'onglet Moi montre les 7 disques ; Progrès et records montre la comparaison avec tes semaines d'avant et les graphiques d'avancement. Règles : `src/core/rang.ts`.
- **Montre Garmin** : « Vers ma montre » (sous la séance du jour, et dans la séance de course) montre la séance étape par étape et crée un vrai fichier d'entraînement `.FIT` (échauffement, fractions, récup, zones cardio ; séries et repos pour le renfo). On le copie dans `GARMIN/NewFiles` en branchant la montre en USB. L'envoi direct par Garmin Connect demande un accès développeur Garmin (à demander). Code : `src/core/montre.ts`.
- Le plan est simulé par des règles (`planSemaine` dans `src/core/plan.ts`), en attendant le vrai calcul du plan. Le rythme est dans `src/core/rythme.ts`.

## Ce que l'app fait déjà

| Fonction | État |
| --- | --- |
| Démarrage : profil, course et date, objectifs en parallèle, poids cible, rythme, matériel, zones sensibles, consentement | Fait |
| Check-in du matin et feu du jour avec sa raison | Fait |
| Séance adaptée au feu, « Je ne peux pas » | Fait |
| Séance de force guidée (chaque série charge un disque sur la barre) : séries, charges, chrono de repos, exercices selon le matériel | Fait |
| Exercices au temps (gainage...) : décompte, animation du bon geste et consigne technique | Fait |
| Séance Hyrox : 8 ateliers et les courses entre chaque, variantes maison sans matériel | Fait |
| Séance de course : brief puis saisie de la durée, distance, dénivelé | Fait (montre : plus tard) |
| Douleur suivie d'un jour à l'autre, reprise progressive, retour après une absence | Fait |
| Vue de la semaine, séance découverte de 10 min | Fait |
| Rappel du jour à l'heure choisie | Fait, à essayer sur un vrai téléphone |
| Fin de séance : durée réelle, difficulté à choisir, points d'effort, record, avance sur la route | Fait |
| Parcours : route sans fin peinte d'un seul tenant (6 décors qui se fondent l'un dans l'autre, 4 lumières), animaux, bateaux et météo animés, ravitos, bornes, villes-étapes, décor suivant caché dans les nuages, avatar qui court et laisse ses traces de pas | Fait |
| Objectifs en villes-étapes sur la route (course, poids, force) | Fait |
| Repas : goûts, semaine de repas, autre plat, repas mangés, liste de courses | Fait |
| Moi : disques des rangs, comparaison avec soi, graphique de régularité, effort, rythme, records, trophées, historique | Fait |
| Profil : réglages, matériel, compte, suppression des données | Fait |
| Session mémorisée, et données relues à l'ouverture (profil, objectifs, check-in du jour, séances, position sur la route) | Fait |
| Backend : comptes, profil, carte, objectifs, check-ins, séances, progression, export, suppression | Fait, 14 tests |
| Avatar personnalisable (peau, visage, coiffure, tenue, accessoires), 10 pièces à gagner aux ravitos | Fait |

## Ce qui manque encore

- **Utilisation hors ligne avec un compte** : si le serveur est injoignable à l'ouverture, l'app propose de réessayer ou de continuer sans compte ; ce qui est fait pendant une coupure n'est pas renvoyé ensuite.
- **Apple Santé, Health Connect**, envoi direct Garmin Connect (accès développeur), Apple Watch (WorkoutKit, app compilée), notifications, abonnement.
- **Plan sur plusieurs mois** : pour l'instant la carte répète une semaine type par objectif.
- **Validation** des seuils par un coach et des repas par un diététicien.

## Commandes

| Commande | À quoi elle sert |
| --- | --- |
| `npm run backend` | Lancer le back en dev |
| `npm run backend:prod` | Lancer le back en prod (base Neon) |
| `npm run dev` | Lancer le front en dev |
| `npm run prod` | Lancer le front en prod |
| `npm run dev -- --web` | Lancer le front dans le navigateur du PC |
| `npm run mobile` | Ouvrir le front web dans une fenêtre de téléphone |
| `npm test` | 101 tests : règles, session et relecture |
| `npm run typecheck` | Vérifier les types |
| `cd backend; .venv\Scripts\python -m pytest` | 14 tests du backend |

Les commandes `npm run backend` et `npm run backend:prod` sont écrites pour Windows (`.venv\Scripts`).

Pour comprendre où va chaque chose : `ARCHITECTURE.md`. Pour la suite : `ETAPES.md`.
