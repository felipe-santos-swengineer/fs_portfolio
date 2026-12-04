export const ROCKET_SITE = 9;
export const LAB_RETURN_SITE = 10;
export const ROCKET_PAD = { x: 21.6, z: 5.6 };
export const LAB_ORIGIN = { x: 21.6, y: 36, z: -7.2 };
export const LAB_ARRIVAL = { x: LAB_ORIGIN.x, z: LAB_ORIGIN.z + 2.5 };
export const LAB_PORTAL = { x: LAB_ORIGIN.x + 6, z: LAB_ORIGIN.z + 5 };
export const ROCKET_ARRIVAL = { x: ROCKET_PAD.x - 2.05, z: ROCKET_PAD.z };

export const LAB_APPS = [
  { site: 11, name: 'Oficinexo', host: 'oficinexo.fslab.com.br', x: -6, z: -3.9, color: '#efbf73',
    pt: 'Ferramentas online para cálculos, PDFs e imagens', en: 'Online tools for calculations, PDFs, and images' },
  { site: 12, name: 'Nexo', host: 'ia-learning.fslab.com.br', x: -2, z: -3.9, color: '#64dcf4',
    pt: 'Atividades para aprender sobre inteligência artificial', en: 'Activities for learning about artificial intelligence' },
  { site: 13, name: 'Freelancer Vitrine', host: 'freelancer-vitrine.fslab.com.br', x: 2, z: -3.9, color: '#b1a4ff',
    pt: 'Catálogo de aplicações demonstrativas', en: 'Catalog of demo applications' },
  { site: 14, name: 'Tela Livre', host: 'tela-livre.fslab.com.br', x: 6, z: -3.9, color: '#97e5ac',
    pt: 'Compartilhamento de tela ao vivo', en: 'Live screen sharing' },
];

export const labAppUrl = app => `https://${app.host}/`;

export function canWalkSkyLab(x, z) {
  const localX = x - LAB_ORIGIN.x;
  const localZ = z - LAB_ORIGIN.z;
  return Math.abs(localX) < 8.65 && localZ > -5.8 && localZ < 6.6
    && !(Math.abs(localX + 6.65) < 1.35 && Math.abs(localZ - 3.5) < .6)
    && !LAB_APPS.some(app => Math.abs(localX - app.x) < 1.22 && Math.abs(localZ - app.z) < .75);
}

export function nearbySkyLabApp(x, z) {
  return LAB_APPS.find(app => Math.hypot(x - LAB_ORIGIN.x - app.x, z - LAB_ORIGIN.z - app.z) < 2.1)?.site ?? -1;
}
