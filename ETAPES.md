# Les étapes, dans l'ordre

Chaque étape donne un résultat visible. On ne passe à la suivante que quand « C'est fini quand » est rempli. Dans VS Code, ouvre Claude et dis « on fait l'étape N » : `CLAUDE.md` lui donne les règles du projet.

## Étape 1 : tout lancer chez toi

**Pourquoi.** Tant que l'app et le backend ne tournent pas sur ta machine, rien d'autre ne compte.

**Ce que tu fais.** Les deux parties du `README.md` : l'app (`npm install`, `npx expo start`), puis le backend (`pip install`, `uvicorn`). Puis `git init` et un dépôt privé sur GitHub.

**C'est fini quand.** Tu fais un check-in sur ton téléphone, tu crées un compte dans Profil, et ta séance apparaît dans http://localhost:8000/docs avec `GET /seances`.

## Étape 2 : garder la session et recharger les données

**Pourquoi.** Aujourd'hui l'app envoie au backend mais repart de zéro à chaque ouverture.

**Ce qu'on construit.**
- Mémoriser le jeton sur le téléphone (`npx expo install expo-secure-store`).
- À l'ouverture : relire profil, objectifs, check-in du jour, séances et position depuis le backend.
- Le « jour suivant » de démonstration disparaît : l'app compare la date du dernier check-in à aujourd'hui.

**C'est fini quand.** Tu fermes l'app, tu la rouvres : tu es toujours connecté, au bon endroit.

## Étape 3 : comprendre et modifier une règle

**Pourquoi.** C'est toi qui devras ajuster les règles avec un coach.

**Ce que tu fais.** Ouvre `src/core/feu.ts`. Lance `npm test`. Change un seuil, relance : un test échoue. Remets-le. Ajoute ensuite une règle de ton choix avec son test.

**C'est fini quand.** Tu as ajouté une règle et son test, et les deux passent.

## Étape 4 : le vrai plan

**Pourquoi.** La carte répète une semaine type. Il faut des phases (base, spécifique, affûtage) et des semaines de récupération jusqu'à la course.

**Ce qu'on construit.** `src/core/plan.ts` génère la suite de séances étape par étape selon l'objectif, la date et le niveau. Une ville-étape devient un vrai test (10 km chrono, max au squat) et demande le résultat.

**Ce que tu fais.** Tu fais relire les plans par un coach diplômé.

**C'est fini quand.** La semaine 10 d'un plan ultra-trail n'est pas la même que la semaine 1.

## Étape 5 : la carte illustrée

**Fait.** La route sans fin : 6 décors, ravitos, villes-étapes, avatar personnalisable qui court. Les images viennent de `studio/`.

**Ce qu'on construit.** Une illustration par biome en image de fond, le chemin qui se dessine en s'animant, l'avatar qui avance (`npx expo install react-native-svg`, animations avec Reanimated, déjà installé).

**Ce que tu fais.** Tu fais dessiner les biomes (illustrateur ou outil de génération d'images).

**C'est fini quand.** La carte du téléphone est au moins aussi belle que celle du prototype web.

## Étape 6 : séance de force complète

**Ce qu'on construit.** Plus d'exercices, remplacement d'un exercice en cours de séance, démonstrations, historique par exercice, ateliers Hyrox guidés.

**C'est fini quand.** Tu fais une vraie séance à la salle avec l'app, sans papier.

## Étape 7 : santé du téléphone et montre

**À savoir.** À partir d'ici Expo Go ne suffit plus : il faut une version de développement (`eas build --profile development`) et un compte développeur Apple pour l'iPhone.

**Ce qu'on construit.** Lecture du sommeil et de la fréquence cardiaque (Apple Santé, Health Connect), puis import des séances de course. Garmin dès que l'accès développeur est accordé.

**C'est fini quand.** Le feu affiche ta vraie durée de sommeil.

## Étape 8 : notifications

**Ce qu'on construit.** Rappel du check-in à l'heure choisie, rappel doux si la séance attend depuis 3 jours.

## Étape 9 : mise en ligne du backend

**Ce qu'on construit.** Base PostgreSQL hébergée dans l'Union européenne, backend déployé, `SECRET_KEY` de production, migrations de base avec Alembic.

**C'est fini quand.** L'app marche en 4G, loin de ton ordinateur.

## Étape 10 : vie privée et juridique

**Ce qu'on construit.** Écran de consentement daté, export depuis l'app, politique de confidentialité.

**Déjà là.** La case de consentement et une politique provisoire (`src/features/confidentialite/Politique.tsx`) : il manque le responsable et son contact.

**Ce que tu fais.** Relecture par un juriste.

## Étape 11 : bêta

**Ce qu'on construit.** Compilation avec EAS Build, TestFlight et test interne Google Play.

**C'est fini quand.** Cinq athlètes ont l'app et avancent sur la carte.

## Ensuite

| Bloc | Contenu |
| --- | --- |
| Nutrition | Plus de plats, valeurs relues, goûts enregistrés côté serveur |
| Abonnement | Essai 7 jours, 12,99 € par mois ou 89 € par an, avec RevenueCat |
| Modèle de risque | Le gradient boosting du mémoire remplace la règle du ratio, quand `douleurhebdo` est assez remplie |
| Coach IA | Par-dessus les règles, en dernier |
