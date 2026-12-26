// Les images 3D, fabriquées par les scripts du dossier studio/ (voir studio/README.md pour les refaire).
export const MONDES = [
  require('@/assets/images/rendus/monde-0.webp'), require('@/assets/images/rendus/monde-1.webp'), require('@/assets/images/rendus/monde-2.webp'),
  require('@/assets/images/rendus/monde-3.webp'), require('@/assets/images/rendus/monde-4.webp'), require('@/assets/images/rendus/monde-5.webp'),
];

export const CASES = {
  avenir: require('@/assets/images/rendus/case-avenir.webp'), faite: require('@/assets/images/rendus/case-faite.webp'), sautee: require('@/assets/images/rendus/case-sautee.webp'),
  encours: require('@/assets/images/rendus/case-encours.webp'), objectif: require('@/assets/images/rendus/case-objectif.webp'),
};

export const PARCOURS = {
  ravitoAllume: require('@/assets/images/rendus/ravito-allume.webp'), ravitoEteint: require('@/assets/images/rendus/ravito-eteint.webp'),
  arche: require('@/assets/images/rendus/arche.webp'), nuages: require('@/assets/images/rendus/nuages.webp'), nuage: require('@/assets/images/rendus/nuage.webp'),
};

export const KILO = {
  calme: require('@/assets/images/rendus/kilo-calme.webp'), clin: require('@/assets/images/rendus/kilo-calme-clin.webp'), content: require('@/assets/images/rendus/kilo-content.webp'),
  effort: require('@/assets/images/rendus/kilo-effort.webp'), dort: require('@/assets/images/rendus/kilo-dort.webp'),
};

/** Une foulée de Kilo, en 8 images. */
export const FOULEE = [
  require('@/assets/images/rendus/course-0.webp'), require('@/assets/images/rendus/course-1.webp'), require('@/assets/images/rendus/course-2.webp'), require('@/assets/images/rendus/course-3.webp'),
  require('@/assets/images/rendus/course-4.webp'), require('@/assets/images/rendus/course-5.webp'), require('@/assets/images/rendus/course-6.webp'), require('@/assets/images/rendus/course-7.webp'),
];

/** Kilo qui pousse sa barre : 0 aux épaules, 5 bras tendus. */
export const LEVER = [
  require('@/assets/images/rendus/leve-0.webp'), require('@/assets/images/rendus/leve-1.webp'), require('@/assets/images/rendus/leve-2.webp'),
  require('@/assets/images/rendus/leve-3.webp'), require('@/assets/images/rendus/leve-4.webp'), require('@/assets/images/rendus/leve-5.webp'),
];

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
