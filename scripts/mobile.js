// Ouvre l'app web dans une fenêtre Chrome de la taille d'un iPhone : sans barre d'adresse,
// avec un navigateur « mobile » (user-agent iPhone) et l'écran tactile simulé.
// Utilisation : lance d'abord le front (npm run dev -- --web), puis `npm run mobile`.
// Option : une autre adresse, ex. `npm run mobile -- http://localhost:8082`.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const url = process.argv[2] ?? 'http://localhost:8081';

// Taille d'un iPhone 15 (390 × 844 points), plus la barre de titre de la fenêtre.
const LARGEUR = 390;
const HAUTEUR = 844;
const BARRE_TITRE = 32;

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

const candidats = [
  process.env.CHROME_PATH,
  path.join(process.env.PROGRAMFILES ?? 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  path.join(process.env['PROGRAMFILES(X86)'] ?? 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  path.join(process.env.LOCALAPPDATA ?? '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);

const chrome = candidats.find((c) => fs.existsSync(c));
if (!chrome) {
  console.error('Chrome introuvable. Indique son chemin : $env:CHROME_PATH="C:\\...\\chrome.exe" puis relance.');
  process.exit(1);
}

// Un profil Chrome à part : ta fenêtre Chrome habituelle n'est pas touchée.
const profil = path.join(os.tmpdir(), 'coach-hybride-vue-mobile');

spawn(chrome, [
  `--app=${url}`,
  `--window-size=${LARGEUR},${HAUTEUR + BARRE_TITRE}`,
  `--user-data-dir=${profil}`,
  `--user-agent=${IPHONE}`,
  '--touch-events=enabled',
  '--no-first-run',
  '--no-default-browser-check',
], { detached: true, stdio: 'ignore' }).unref();

console.log(`Vue mobile ouverte (${LARGEUR} × ${HAUTEUR}) sur ${url}`);
