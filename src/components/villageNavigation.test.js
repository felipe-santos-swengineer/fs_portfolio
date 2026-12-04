import { canWalk, nearbySite, SITES, PORTAL, PORTAL_ARRIVAL, MARKET_DISPLAY, MARKET_FOOD, MARKET_POTIONS, isCastleThreshold, isThroneExit, walkingSurface, overlapsRoad, advanceFootsteps } from './villageNavigation';
import { canWalkSkyLab, LAB_APPS, LAB_ARRIVAL, LAB_ORIGIN, LAB_PORTAL, LAUNCH_BRIDGE, nearbySkyLabApp, ROCKET_ARRIVAL, ROCKET_PAD, ROCKET_SITE } from './skyLabNavigation';

test('o foguete e os terminais são alcançáveis sem atravessar os modelos ou a borda da nuvem', () => {
  for (let z = 8; z < ROCKET_ARRIVAL.z; z += .25) {
    expect(canWalk(LAUNCH_BRIDGE.x, z)).toBe(true);
  }
  expect(canWalk(LAUNCH_BRIDGE.x + 3, LAUNCH_BRIDGE.z)).toBe(false);
  expect(nearbySite(LAUNCH_BRIDGE.x, 8)).not.toBe(ROCKET_SITE);
  expect(canWalk(ROCKET_PAD.x, ROCKET_PAD.z)).toBe(false);
  expect(canWalk(ROCKET_ARRIVAL.x, ROCKET_ARRIVAL.z)).toBe(true);
  expect(nearbySite(ROCKET_ARRIVAL.x, ROCKET_ARRIVAL.z)).toBe(ROCKET_SITE);
  expect(canWalkSkyLab(LAB_ARRIVAL.x, LAB_ARRIVAL.z)).toBe(true);
  expect(canWalkSkyLab(LAB_PORTAL.x, LAB_PORTAL.z)).toBe(true);
  expect(canWalkSkyLab(LAB_ORIGIN.x + 9, LAB_ORIGIN.z)).toBe(false);
  for (const app of LAB_APPS) {
    const x = LAB_ORIGIN.x + app.x;
    const z = LAB_ORIGIN.z + app.z;
    expect(canWalkSkyLab(x, z)).toBe(false);
    expect(canWalkSkyLab(x, z + 1)).toBe(true);
    expect(nearbySkyLabApp(x, z + 1)).toBe(app.site);
  }
});

test('o viajante pode caminhar nas ruas e se aproximar de todas as entradas', () => {
  expect(canWalk(0, 5)).toBe(true);
  for (const [index, site] of SITES.entries()) {
    expect(canWalk(site.x, site.z + 3.1)).toBe(true);
    expect(nearbySite(site.x, site.z + 3.1)).toBe(index);
  }
});

test('os passos acompanham a distância percorrida, sem disparar ao ficar parado', () => {
  expect(advanceFootsteps(.5, 0)).toEqual({ steps: 0, distance: .5 });
  expect(advanceFootsteps(1, .5)).toEqual({ steps: 1, distance: .25 });
  expect(advanceFootsteps(0, 2.5)).toEqual({ steps: 2, distance: 0 });
  const lowFps = Array.from({ length: 30 }).reduce(s => { const n = advanceFootsteps(s.distance, 4.2 / 30); return { distance: n.distance, steps: s.steps + n.steps }; }, { distance: 0, steps: 0 });
  const highFps = Array.from({ length: 120 }).reduce(s => { const n = advanceFootsteps(s.distance, 4.2 / 120); return { distance: n.distance, steps: s.steps + n.steps }; }, { distance: 0, steps: 0 });
  expect(lowFps.steps).toBe(highFps.steps);
  expect(walkingSurface(0, 5)).toBe('stone');
  expect(walkingSurface(-7, 9)).toBe('stone');
  expect(walkingSurface(4, 4)).toBe('grass');
});

test('casas, fonte e limite do mapa bloqueiam a caminhada', () => {
  for (const site of SITES) expect(canWalk(site.x, site.z)).toBe(false);
  expect(canWalk(0, 0)).toBe(false);
  expect(canWalk(17, 0)).toBe(true);
  expect(canWalk(0, 19)).toBe(true);
  expect(canWalk(2, 19)).toBe(false);
  expect(canWalk(0, 22)).toBe(false);
  expect(canWalk(0, -18)).toBe(false);
  expect(nearbySite(0, 5)).toBe(-1);
  expect(canWalk(PORTAL.x, PORTAL.z)).toBe(true);
  expect(nearbySite(PORTAL.x, PORTAL.z)).toBe(4);
  expect(canWalk(0, -19)).toBe(false);
});

test('a margem das ruas protege o caminho das arvores e pedras', () => {
  expect(overlapsRoad(0, 13, 1.3)).toBe(true);
  expect(overlapsRoad(-14, 2, 1.3)).toBe(true);
  expect(overlapsRoad(8, 10, 1.3)).toBe(true);
  expect(overlapsRoad(8, 5, 1.3)).toBe(false);
});

test('a porta do castelo e acessivel sem atravessar a parede', () => {
  expect(canWalk(0, -17)).toBe(true);
  expect(isCastleThreshold(0, -17)).toBe(true);
  expect(nearbySite(0, -17)).toBe(5);
  expect(isCastleThreshold(3, -17)).toBe(false);
  expect(canWalk(0, -17.5)).toBe(false);
});

test('a vitrine do mercado pode ser aberta sem bloquear a rua', () => {
  expect(canWalk(MARKET_DISPLAY.x, MARKET_DISPLAY.z)).toBe(true);
  expect(nearbySite(MARKET_DISPLAY.x, MARKET_DISPLAY.z)).toBe(6);
  expect(canWalk(MARKET_FOOD.x, MARKET_FOOD.z)).toBe(true);
  expect(nearbySite(MARKET_FOOD.x, MARKET_FOOD.z)).toBe(7);
  expect(canWalk(MARKET_POTIONS.x, MARKET_POTIONS.z)).toBe(true);
  expect(nearbySite(MARKET_POTIONS.x, MARKET_POTIONS.z)).toBe(8);
  expect(canWalk(13, 0)).toBe(true);
  expect(canWalk(22, 0)).toBe(true);
  expect(canWalk(18.5, 0)).toBe(true);
  for (const z of [-8.4, -5, 0, 5, 8.4]) {
    expect(canWalk(17.8, z)).toBe(true);
    expect(canWalk(18.5, z)).toBe(true);
  }
  expect(canWalk(18.5, -8.5)).toBe(false);
  expect(canWalk(18.5, 8.5)).toBe(false);
  expect(canWalk(30, 0)).toBe(false);
});


test('as portas permitem entrar pelas laterais e sair sem explorar o salao', () => {
  expect(isCastleThreshold(1.2, -16.6)).toBe(true);
  expect(isCastleThreshold(-1.2, -16.6)).toBe(true);
  expect(isCastleThreshold(1.5, -16.6)).toBe(false);
  expect(isCastleThreshold(0, -16.3)).toBe(false);
  expect(isThroneExit(0, 10)).toBe(false);
  expect(isThroneExit(1.9, 13.2)).toBe(true);
  expect(isThroneExit(-1.9, 13.2)).toBe(true);
  expect(isThroneExit(2.2, 13.2)).toBe(false);
});


test('the return point is walkable and close to the portal without reopening it', () => {
  expect(canWalk(PORTAL_ARRIVAL.x, PORTAL_ARRIVAL.z)).toBe(true);
  expect(nearbySite(PORTAL_ARRIVAL.x, PORTAL_ARRIVAL.z)).toBe(4);
  expect(Math.hypot(PORTAL_ARRIVAL.x-PORTAL.x, PORTAL_ARRIVAL.z-PORTAL.z)).toBeGreaterThan(1.1);
});
