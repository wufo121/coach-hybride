// node studio/dessiner.cjs            : refait toutes les images
// node studio/dessiner.cjs mondes     : seulement une partie
const parties = {
  mondes: () => require('./mondes.cjs').dessinerMondes(),
  parcours: () => require('./parcours.cjs').dessinerParcours(),
  scenes: () => require('./scenes.cjs').dessinerScenes(),
};
(async () => { for (const p of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(parties)) await parties[p](); })();
