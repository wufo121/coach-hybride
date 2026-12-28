import type { Dessin } from '@/core';

// Les images du parcours, dessinées par les scripts du dossier studio/ (voir studio/README.md pour les refaire).
/** La fresque : 12 bandes de 100 bornes qui se suivent sans raccord, puis recommencent. Deux par paysage. */
export const BANDES = [
  require('@/assets/images/rendus/bande-0.webp'), require('@/assets/images/rendus/bande-1.webp'),
  require('@/assets/images/rendus/bande-2.webp'), require('@/assets/images/rendus/bande-3.webp'),
  require('@/assets/images/rendus/bande-4.webp'), require('@/assets/images/rendus/bande-5.webp'),
  require('@/assets/images/rendus/bande-6.webp'), require('@/assets/images/rendus/bande-7.webp'),
  require('@/assets/images/rendus/bande-8.webp'), require('@/assets/images/rendus/bande-9.webp'),
  require('@/assets/images/rendus/bande-10.webp'), require('@/assets/images/rendus/bande-11.webp'),
];
/** Le tout début du voyage : la première bande, et ce qu'on voit dessous. */
export const DEPART = { bande: require('@/assets/images/rendus/bande-depart.webp'), avant: require('@/assets/images/rendus/bande-avant.webp') };

/** Ce qui bouge sur la fresque. Les places sont dans fresque.json, écrit par studio/mondes.cjs. */
export const VIVANTS: Record<string, number> = {
  canard: require('@/assets/images/rendus/vie-canard.webp'), voilier: require('@/assets/images/rendus/vie-voilier.webp'),
  voilierBleu: require('@/assets/images/rendus/vie-voilierBleu.webp'), voilierLilas: require('@/assets/images/rendus/vie-voilierLilas.webp'),
  renard: require('@/assets/images/rendus/vie-renard.webp'), crabe: require('@/assets/images/rendus/vie-crabe.webp'),
  papillon: require('@/assets/images/rendus/vie-papillon.webp'), papillonJaune: require('@/assets/images/rendus/vie-papillonJaune.webp'),
  mouette: require('@/assets/images/rendus/vie-mouette.webp'), montgolfiere: require('@/assets/images/rendus/vie-montgolfiere.webp'),
  nacelle: require('@/assets/images/rendus/vie-nacelle.webp'), ailes: require('@/assets/images/rendus/vie-ailes.webp'),
  roue: require('@/assets/images/rendus/vie-roue.webp'), halo: require('@/assets/images/rendus/vie-halo.webp'),
};

export const PARCOURS = {
  ravitoAllume: require('@/assets/images/rendus/ravito-allume.webp'), ravitoAvenir: require('@/assets/images/rendus/ravito-avenir.webp'),
  villeAvenir: require('@/assets/images/rendus/ville-avenir.webp'), villeAtteinte: require('@/assets/images/rendus/ville-atteinte.webp'),
  bornePassee: require('@/assets/images/rendus/borne-passee.webp'), borneAvenir: require('@/assets/images/rendus/borne-avenir.webp'), nuages: require('@/assets/images/rendus/nuages.webp'), nuage: require('@/assets/images/rendus/nuage.webp'),
  cadeau: require('@/assets/images/rendus/cadeau.webp'),
};

export const BARRE = require('@/assets/images/rendus/barre.webp');
/** Les disques vus par la tranche, dans l'ordre où on les charge. */
export const DISQUES = [
  require('@/assets/images/rendus/disque-tartan.webp'), require('@/assets/images/rendus/disque-fluo.webp'), require('@/assets/images/rendus/disque-blanc.webp'),
  require('@/assets/images/rendus/disque-rose.webp'), require('@/assets/images/rendus/disque-cobalt.webp'),
];

export const FONDS = {
  force: require('@/assets/images/rendus/fond-force.webp'), podium: require('@/assets/images/rendus/fond-podium.webp'), course: require('@/assets/images/rendus/bande-course.webp'),
};

/** Un disque par rang, de la gomme à la légende (même ordre que PALIERS dans src/core/rang.ts). */
export const RANGS = [
  require('@/assets/images/rendus/rang-0.webp'), require('@/assets/images/rendus/rang-1.webp'), require('@/assets/images/rendus/rang-2.webp'), require('@/assets/images/rendus/rang-3.webp'),
  require('@/assets/images/rendus/rang-4.webp'), require('@/assets/images/rendus/rang-5.webp'), require('@/assets/images/rendus/rang-6.webp'),
];

/** Les choix à toucher : lieu, matériel, régime, aliments. Quel mot a quel dessin : src/core/choix.ts. */
export const ICONES: Record<Dessin, number> = {
  salle: require('@/assets/images/rendus/icone-salle.webp'),
  maison: require('@/assets/images/rendus/icone-maison.webp'),
  halteres: require('@/assets/images/rendus/icone-halteres.webp'),
  kettlebell: require('@/assets/images/rendus/icone-kettlebell.webp'),
  barre: require('@/assets/images/rendus/icone-barre.webp'),
  banc: require('@/assets/images/rendus/icone-banc.webp'),
  traction: require('@/assets/images/rendus/icone-traction.webp'),
  elastiques: require('@/assets/images/rendus/icone-elastiques.webp'),
  corde: require('@/assets/images/rendus/icone-corde.webp'),
  rameur: require('@/assets/images/rendus/icone-rameur.webp'),
  omnivore: require('@/assets/images/rendus/icone-omnivore.webp'),
  vegetarien: require('@/assets/images/rendus/icone-vegetarien.webp'),
  poulet: require('@/assets/images/rendus/icone-poulet.webp'),
  'boeuf-hache': require('@/assets/images/rendus/icone-boeuf-hache.webp'),
  saumon: require('@/assets/images/rendus/icone-saumon.webp'),
  oeufs: require('@/assets/images/rendus/icone-oeufs.webp'),
  riz: require('@/assets/images/rendus/icone-riz.webp'),
  pates: require('@/assets/images/rendus/icone-pates.webp'),
  'patate-douce': require('@/assets/images/rendus/icone-patate-douce.webp'),
  avocat: require('@/assets/images/rendus/icone-avocat.webp'),
  skyr: require('@/assets/images/rendus/icone-skyr.webp'),
  'beurre-cacahuete': require('@/assets/images/rendus/icone-beurre-cacahuete.webp'),
  brocolis: require('@/assets/images/rendus/icone-brocolis.webp'),
  epinards: require('@/assets/images/rendus/icone-epinards.webp'),
  courgettes: require('@/assets/images/rendus/icone-courgettes.webp'),
  poivrons: require('@/assets/images/rendus/icone-poivrons.webp'),
  carottes: require('@/assets/images/rendus/icone-carottes.webp'),
  thon: require('@/assets/images/rendus/icone-thon.webp'),
  tofu: require('@/assets/images/rendus/icone-tofu.webp'),
  lentilles: require('@/assets/images/rendus/icone-lentilles.webp'),
  'pois-chiches': require('@/assets/images/rendus/icone-pois-chiches.webp'),
  banane: require('@/assets/images/rendus/icone-banane.webp'),
  feta: require('@/assets/images/rendus/icone-feta.webp'),
  lait: require('@/assets/images/rendus/icone-lait.webp'),
  ble: require('@/assets/images/rendus/icone-ble.webp'),
  coque: require('@/assets/images/rendus/icone-coque.webp'),
  poisson: require('@/assets/images/rendus/icone-poisson.webp'),
  genou: require('@/assets/images/rendus/icone-genou.webp'),
  dos: require('@/assets/images/rendus/icone-dos.webp'),
  epaule: require('@/assets/images/rendus/icone-epaule.webp'),
  cheville: require('@/assets/images/rendus/icone-cheville.webp'),
  hanche: require('@/assets/images/rendus/icone-hanche.webp'),
  mollet: require('@/assets/images/rendus/icone-mollet.webp'),
  homme: require('@/assets/images/rendus/icone-homme.webp'),
  femme: require('@/assets/images/rendus/icone-femme.webp'),
  age: require('@/assets/images/rendus/icone-age.webp'),
  poids: require('@/assets/images/rendus/icone-poids.webp'),
  taille: require('@/assets/images/rendus/icone-taille.webp'),
  date: require('@/assets/images/rendus/icone-date.webp'),
  distance: require('@/assets/images/rendus/icone-distance.webp'),
  cible: require('@/assets/images/rendus/icone-cible.webp'),
  'medaille-5': require('@/assets/images/rendus/icone-medaille-5.webp'),
  'medaille-10': require('@/assets/images/rendus/icone-medaille-10.webp'),
  'medaille-21': require('@/assets/images/rendus/icone-medaille-21.webp'),
  'medaille-42': require('@/assets/images/rendus/icone-medaille-42.webp'),
  trail: require('@/assets/images/rendus/icone-trail.webp'),
  ultra: require('@/assets/images/rendus/icone-ultra.webp'),
  hyrox: require('@/assets/images/rendus/icone-hyrox.webp'),
  'sans-course': require('@/assets/images/rendus/icone-sans-course.webp'),
  muscle: require('@/assets/images/rendus/icone-muscle.webp'),
  force: require('@/assets/images/rendus/icone-force.webp'),
  balance: require('@/assets/images/rendus/icone-balance.webp'),
  forme: require('@/assets/images/rendus/icone-forme.webp'),
};
