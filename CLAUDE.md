# Coach Hybride

App mobile de coaching hybride (force + course). Réponses en français simple et concises : Antoine apprend en codant.

## Docs (ne lire que si la tâche le demande)
- `ARCHITECTURE.md` : où placer un nouveau fichier.
- `ETAPES.md` : quelle est la prochaine étape.
- `AGENTS.md` : règles Expo. Doc Expo à consulter seulement pour une API Expo/RN incertaine (version dans `package.json`).

## Structure
- `src/core/` : tout le métier (feu, plan (N séances choisies = N séances, une par jour), semaine, douleur et reprise, hyrox, rythme, aléas, rangs, montre .FIT, carte, voyage (route en bornes, ravitos, décors, villes-étapes), avatar, effort, repas), TS pur sans React/Expo. Chaque règle testée dans `src/core/*.test.ts`.
- `src/features/<ecran>/` : un dossier par écran, aucun calcul métier. `src/app/` ne fait que réexporter (Expo Router).
- 3 onglets : Parcours (`features/sentier`, accueil), Repas, Moi (`features/moi`, avec Progrès et Profil).
- État : `useApp()` (`src/state/store.tsx`). Réseau : `src/api/client.ts`.
- `backend/` : FastAPI + SQLModel (SQLite local, PostgreSQL prod). Chaque route testée dans `backend/tests/`.

## Règles
- Identifiants métier en français sans accents (`calculerFeu`, `pointsEffort`).
- Texte affiché : « points d'effort » (pas UA), « difficulté » (pas RPE), « max estimé » (pas 1RM).
- Couleurs dans `src/constants/couleurs.ts` ; vert/orange/rouge = feu (seule exception : rythme de Progrès, vert = bien dosé, rouge = trop vite), jaune = objectifs.
- Police : `fontFamily: P.gras` (`src/constants/polices.ts`), jamais `fontWeight`. `P.noir` est très étroite : titres et nombres, en grand.
- Images 2D : dessinées par `studio/` (SVG écrit en Node), listées dans `src/constants/images.ts`. Ne pas les retoucher à la main. L'avatar est dessiné en direct (`src/components/ui/avatar/`).
- Points d'effort (minutes prévues, intensité respectée) = rangs ; charge (minutes × difficulté) = rythme. Ne jamais récompenser le surmenage.
- Pas d'IA. Seuils du moteur provisoires.
- Santé : consentement explicite avant collecte, aucun secret dans l'app.
- `npx expo install` pour toute lib, jamais `npm install`. Ne pas toucher `ios/` ni `android/`.

## Commandes
- `npm test` · `npm run typecheck`
- `cd backend && pytest`
- `npm run backend` (dev, SQLite `backend/coach-dev.db`, routes `/dev/*`) · `npm run dev` / `npm run prod` (copie `.env.dev`/`.env.prod` dans `.env` puis lance Expo)
- `npm run mobile` : fenêtre Chrome taille iPhone sur le front web (`npm run dev -- --web`). Mode dev (`modeDev` dans le store) : route sans nuages, séances enchaînées, données de démo.
- Prod : base Neon `coach-hybride` (eu-central-1), réglages dans `backend/.env.prod` (secret, ignoré par git). `npm run backend:prod` = backend local branché sur Neon ; `/dev/*` absent.
