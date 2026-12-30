# Architecture

Deux programmes dans un seul dépôt : l'app mobile (à la racine) et le backend (`backend/`).

```
coach-hybride/
├─ src/
│  ├─ app/              Les routes. Un fichier = une adresse. Ils réexportent juste un écran.
│  │  ├─ _layout.tsx    Choisit quoi afficher : démarrage, séance en cours, ou les onglets
│  │  ├─ index.tsx      Parcours (l'accueil)
│  │  ├─ repas.tsx      Repas
│  │  └─ moi/           Moi, et ses deux pages : progres.tsx et profil.tsx
│  ├─ features/         Les écrans, un dossier par fonctionnalité
│  │  ├─ demarrage/     Avatar, puis 3 écrans courts : profil, objectif, niveau
│  │  ├─ ouverture/     Chargement, serveur injoignable, session expirée
│  │  ├─ compte/        Formulaire de connexion
│  │  ├─ checkin/       Les 4 questions du matin
│  │  ├─ sentier/       L'accueil : la carte en fond, et la feuille du bas (check-in, séance, pause, bilan)
│  │  ├─ avatar/        L'atelier : choisir son apparence
│  │  ├─ carte/         La route : fresque, vivants et météo, bornes, ravitos, villes-étapes, avatar qui court
│  │  ├─ objectifs/     Le formulaire d'objectif
│  │  ├─ seance/        Force guidée (une série = un disque de plus sur la barre), course, fin de séance
│  │  ├─ montre/        Envoi de la séance vers la montre
│  │  ├─ moi/           Les disques des rangs
│  │  ├─ repas/         Goûts, repas de la semaine, liste de courses
│  │  ├─ progression/   Effort, rythme, records, trophées, historique
│  │  └─ profil/        Réglages, matériel, compte, suppression des données
│  ├─ core/             Le moteur de règles : TypeScript pur, testé, sans React
│  │  ├─ feu.ts         Feu vert, orange, rouge
│  │  ├─ effort.ts      Points d'effort, ratio de charge
│  │  ├─ plan.ts        Semaine type par objectif, place des séances, adaptation au feu
│  │  ├─ progression.ts Montée et semaines allégées, séries et répétitions
│  │  ├─ charges.ts     Max estimé, charge de départ, charge après chaque séance
│  │  ├─ niveau.ts      Niveau de départ : volume de la première semaine
│  │  ├─ denivele.ts    Coût de la montée, taille des sorties
│  │  ├─ carte.ts       Étapes du plan, placement des objectifs
│  │  ├─ voyage.ts      La route : bornes par séance, ravitos, décors, villes-étapes
│  │  ├─ avatar.ts      Les choix de l'avatar et les pièces à gagner
│  │  ├─ formulaire.ts  Le formulaire de départ : réponses, ce qui manque, profil obtenu
│  │  ├─ calendrier.ts  L'agenda : mois, jours, date en toutes lettres
│  │  ├─ poids.ts       Poids visés sans danger
│  │  ├─ choix.ts       Lieu, matériel, régime, aliments : ce qu'on propose, et le dessin de chacun
│  │  ├─ exercices.ts   Exercices selon le matériel et la semaine
│  │  ├─ nutrition.ts   Calories et macros du jour
│  │  ├─ repas.ts       Plats, goûts, plan de la semaine, courses
│  │  └─ *.test.ts      163 tests avec ceux de state/
│  ├─ state/            L'état de l'app
│  │  ├─ store.tsx      L'état et toutes les actions (useApp)
│  │  ├─ session.ts     L'ouverture : session gardée, jeton expiré, serveur injoignable
│  │  ├─ relecture.ts   Traduit les données du serveur vers l'état de l'app
│  │  └─ jeton.ts       Garde le jeton sur le téléphone (jeton.web.ts : dans le navigateur)
│  ├─ api/client.ts     Toutes les requêtes vers le backend
│  ├─ components/ui/    Boutons, puces, compteurs, barres, confettis, et `avatar/` (dessin et poses de l'avatar)
│  └─ constants/        Couleurs, polices, et la liste des images
├─ docker-compose.yml   Toute l'app en une commande, en dev : le backend, et la version web servie par nginx
├─ docker/              Les recettes des deux images, et lancer.cmd / arreter.cmd
├─ studio/              Les scripts Node qui dessinent les images (voir studio/README.md)
└─ backend/
   ├─ app/
   │  ├─ main.py        Point d'entrée FastAPI
   │  ├─ config.py      Réglages (.env)
   │  ├─ db.py          Connexion à la base
   │  ├─ models.py      Les 7 tables
   │  ├─ schemas.py     Ce que l'API reçoit et renvoie
   │  ├─ security.py    Mots de passe et jetons de connexion
   │  ├─ routers/       auth, profil, suivi (objectifs, check-ins, séances), risque
   │  └─ services/      Calculs partagés (points d'effort, ratio)
   └─ tests/            14 tests
```

## Qui parle à qui

```
Écran (features/)  →  useApp() (state/)  →  moteur (core/)      calculs, sur le téléphone
                              │
                              └→ api/client.ts  →  backend FastAPI  →  base de données
```

- Un écran n'appelle jamais le backend directement : il appelle une action de `useApp()`.
- Une action met à jour l'écran tout de suite, puis envoie au backend en arrière-plan. L'app marche donc sans réseau.
- Le moteur ne connaît ni React ni le réseau. On peut le tester seul, en une seconde.

## La base de données

| Environnement | Base | Pourquoi |
| --- | --- | --- |
| Sur ton ordinateur | SQLite, un fichier `backend/coach.db` | Rien à installer, se crée tout seul au démarrage |
| En production | PostgreSQL hébergé (Neon, Supabase, Railway) | Fiable, sauvegardé, région Union européenne |

Le code est le même dans les deux cas : seule la ligne `DATABASE_URL` de `backend/.env` change. C'est SQLModel qui traduit.

| Table | Contenu |
| --- | --- |
| `utilisateur` | E-mail et mot de passe haché |
| `profil` | Profil, matériel, goûts, étape du plan (`case_actuelle`), date du consentement santé |
| `carte` | Étape du plan, efforts déjà faits, course visée, suivi (série, semaine, pause, avatar, `route` : bornes et villes-étapes), records |
| `objectif` | Libellé, délai (`case_depart` et `case_cible` ne servent plus qu'aux comptes d'avant la route) |
| `checkin` | Les 4 réponses du jour, le feu et sa raison (un par jour) |
| `seance` | Séance faite, durée, difficulté, points d'effort, séries |
| `douleurhebdo` | Question hebdomadaire sur les blessures : les étiquettes du futur modèle de risque |

## Les routes du backend

| Route | Rôle |
| --- | --- |
| `POST /auth/inscription`, `POST /auth/connexion` | Créer un compte, se connecter (renvoie un jeton) |
| `GET /moi`, `PATCH /moi` | Lire et modifier le profil |
| `GET /moi/export`, `DELETE /moi` | RGPD : exporter ses données, supprimer son compte |
| `GET /carte`, `PUT /carte` | Lire et enregistrer la position sur la carte (c'est l'app qui la tient) |
| `GET /objectifs`, `POST /objectifs`, `DELETE /objectifs/{id}` | Objectifs, placés sur la carte par le serveur |
| `PUT /checkins`, `GET /checkins` | Check-in du jour |
| `POST /seances`, `GET /seances` | Enregistrer une séance (calcule les points ; avance d'une étape seulement si l'app n'a pas enregistré de carte) |
| `GET /progression` | Points des 7 derniers jours, ratio, rythme, étape du plan |
| `GET /risque` | Niveau de risque (règle du ratio pour l'instant) |
| `PUT /douleurs` | Réponse hebdomadaire sur les blessures |

Toutes les routes sauf `/auth` et `/sante` exigent le jeton. La documentation interactive est sur `http://localhost:8000/docs`.
