// Choisit l'environnement de l'app : copie .env.dev ou .env.prod dans .env (le fichier lu par Expo).
// Utilisation : node scripts/env.js dev   (ou prod). Les scripts npm "dev" et "prod" l'appellent pour toi.
const fs = require('fs');
const path = require('path');

const env = process.argv[2];
if (env !== 'dev' && env !== 'prod') {
  console.error('Usage : node scripts/env.js dev|prod');
  process.exit(1);
}
const racine = path.join(__dirname, '..');
const source = path.join(racine, `.env.${env}`);
if (!fs.existsSync(source)) {
  console.error(`Fichier .env.${env} introuvable : copie .env.example en .env.${env} et remplis-le.`);
  process.exit(1);
}
fs.copyFileSync(source, path.join(racine, '.env'));
console.log(`Environnement de l'app : ${env.toUpperCase()}`);
