import * as THREE from 'three';
import { advanceWitchBattle, createWitchBattle, createWitchBattleFloor, createWitchShockFlash, isWitchRefuge, witchLightningProgress, witchPoisonRoute, WITCH_WAVES } from './witchBattle';
import { createWitchGhosts } from './witchGhosts';
import { createCourtyardCutaway } from './courtyardCutaway';

function finishPhase(fight, position) {
  advanceWitchBattle(fight, fight.remaining, position);
}

test('the camera cutaway hides only geometry between the eye and player and restores it', () => {
  const batch = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial(), 2);
  const front = new THREE.Matrix4().makeTranslation(0, 0, 3);
  const behind = new THREE.Matrix4().makeTranslation(0, 0, -3);
  batch.setMatrixAt(0, front);
  batch.setMatrixAt(1, behind);
  const cutaway = createCourtyardCutaway();
  cutaway.add(batch, [[front], [behind]]);
  cutaway.update(new THREE.Vector3(0, 0, 6), new THREE.Vector3());
  const transform = new THREE.Matrix4();
  batch.getMatrixAt(0, transform);
  expect(transform.elements[0]).toBe(0);
  batch.getMatrixAt(1, transform);
  expect(transform.equals(behind)).toBe(true);
  cutaway.update(new THREE.Vector3(6, 0, 0), new THREE.Vector3());
  batch.getMatrixAt(0, transform);
  expect(transform.equals(front)).toBe(true);
});

test('poison lines aim at the player from the caster side, including diagonals', () => {
  const player = { x: 2, z: 3 };
  const horizontal = witchPoisonRoute(player, { x: -11, z: 3 });
  const vertical = witchPoisonRoute(player, { x: 2, z: -13 });
  const diagonal = witchPoisonRoute(player, { x: -9, z: -8 });
  expect(horizontal[0].x).toBeLessThan(player.x);
  expect(horizontal.every(drop => drop.z === player.z)).toBe(true);
  expect(vertical[0].z).toBeLessThan(player.z);
  expect(vertical.every(drop => drop.x === player.x)).toBe(true);
  expect(diagonal[0].x).toBeLessThan(player.x);
  expect(diagonal[0].z).toBeLessThan(player.z);
  expect(diagonal.every(drop => Math.abs((drop.x - player.x) - (drop.z - player.z)) < .001)).toBe(true);
});

test('a new ghost starts at the struck witch and then flies to its own side', () => {
  const scene = new THREE.Scene();
  const material = new THREE.MeshStandardMaterial();
  const mesh = (parent, geometry, color, x, y, z) => {
    const shape = new THREE.Mesh(geometry, material);
    shape.position.set(x, y, z);
    parent.add(shape);
    return shape;
  };
  const sphere = (parent, radius, color, ...coords) => mesh(parent, new THREE.SphereGeometry(radius), color, ...coords);
  const cylinder = (parent, radius, height, color, ...coords) =>
    mesh(parent, new THREE.CylinderGeometry(radius, radius, height), color, ...coords);
  const ghosts = createWitchGhosts(scene, { mesh, sphere, cylinder });
  expect(ghosts.origins).toHaveLength(2);
  const witch = { root: new THREE.Group(), head: new THREE.Group(), cloak: new THREE.Group(), mouth: new THREE.Group() };
  witch.root.position.set(3, 8, -5);
  const battle = { phase: 'strike', strikes: 1 };
  const player = new THREE.Vector3(1, 0, 4);
  const impact = new THREE.Vector3();
  ghosts.update(battle, witch, player, impact, 0, false, 0, false, 4, .016);
  expect(ghosts.origins[0].toArray()).toEqual(witch.root.position.toArray());
  ghosts.update(battle, witch, player, impact, 0, false, 0, false, 4.4, .016);
  expect(ghosts.origins[0].distanceTo(witch.root.position)).toBeGreaterThan(0);
});

test('the water reacts at the lightning impact and keeps refuge coordinates', () => {
  const scene = new THREE.Scene();
  const floor = createWitchBattleFloor(scene);
  const battle = createWitchBattle({ x: 0, z: 7 });
  const impact = new THREE.Vector3(4, 0, -2);
  floor.update(battle);
  const [water, droplets] = scene.children[0].children;
  floor.animate(1, false, battle, impact, true);
  expect(water.material.uniforms.shock.value).toBe(-1);
  expect(water.material.uniforms.refuges.value.map(({ x, y }) => [x, y])).toEqual(battle.safe.map(({ x, z }) => [x, z]));
  finishPhase(battle, battle.safe[0]);
  finishPhase(battle, battle.safe[0]);
  floor.animate(2, false, battle, impact, true);
  expect(water.material.uniforms.impact.value.toArray()).toEqual([4, -2]);
  expect(droplets.visible).toBe(true);
  floor.animate(2, true, battle, impact, true);
  expect(droplets.visible).toBe(false);
  expect(water.material.uniforms.time.value).toBe(0);
});

function dodgePoison(fight) {
  while (fight.phase === 'poisonWarning') {
    const drops = fight.poison.drops.concat(...fight.poison.echoes);
    const dodge = [-14, -7, 0, 7, 14].flatMap(x => [-18, -9, 0, 9, 18].map(z => ({ x, z })))
      .find(position => drops.every(drop => Math.hypot(position.x - drop.x, position.z - drop.z) > 1.65));
    expect(dodge).toBeDefined();
    finishPhase(fight, dodge);
    finishPhase(fight, dodge);
  }
}

test('phantoms cast from other directions and share the poison damage limit', () => {
  const player = { x: 0, z: 7 };
  const fight = createWitchBattle(player, () => 0);
  for (let wave = 1; wave <= 3; wave++) {
    dodgePoison(fight);
    const safe = fight.safe[0];
    finishPhase(fight, safe);
    finishPhase(fight, safe);
    finishPhase(fight, safe);
    if (wave === 3) {
      finishPhase(fight, safe);
      expect(fight.strikes).toBe(1);
      finishPhase(fight, safe);
    }
    finishPhase(fight, player);
  }
  expect(fight.phase).toBe('poisonWarning');
  const { drops, echoes } = fight.poison;
  expect(echoes).toHaveLength(1);
  const [echo] = echoes[0];
  expect(echo.x).not.toBeCloseTo(drops[0].x);
  expect(drops.every(drop => Math.hypot(echo.x - drop.x, echo.z - drop.z) > 1.65)).toBe(true);
  finishPhase(fight, echo);
  advanceWitchBattle(fight, echo.at + .01, echo);
  expect(fight.lives).toBe(2);
  advanceWitchBattle(fight, .1, echo);
  expect(fight.lives).toBe(2);
});

test('the electrified floor takes one life per wave and three mistakes end the fight', () => {
  const player = { x: 0, z: 7 };
  const fight = createWitchBattle(player);
  for (let lives = 2; lives >= 0; lives--) {
    const outside = { x: -16, z: 0 };
    dodgePoison(fight);
    finishPhase(fight, outside);
    expect(fight.phase).toBe('groundCast');
    expect(fight.lives).toBe(lives + 1);
    finishPhase(fight, outside);
    expect(fight.lives).toBe(lives);
    advanceWitchBattle(fight, .3, outside);
    expect(fight.lives).toBe(lives);
    if (lives) {
      advanceWitchBattle(fight, fight.remaining, outside);
      advanceWitchBattle(fight, fight.remaining, player);
    }
  }
  expect(fight.phase).toBe('lost');
});

test('every third wave causes a lightning strike and the third strike wins the fight', () => {
  const fight = createWitchBattle({ x: 16.4, z: -21.9 }, () => .99);
  for (let wave = 1; wave <= WITCH_WAVES; wave++) {
    dodgePoison(fight);
    expect(fight.safe).toHaveLength(3);
    const position = fight.safe[0];
    expect(isWitchRefuge(fight.safe, position)).toBe(true);
    finishPhase(fight, position);
    finishPhase(fight, position);
    expect(fight.phase).toBe('shock');
    advanceWitchBattle(fight, fight.remaining, position);
    if (wave % 3 === 0) {
      expect(fight.phase).toBe('ascent');
      expect(witchLightningProgress(fight)).toBe(0);
      advanceWitchBattle(fight, fight.remaining, position);
      expect(fight.phase).toBe('strike');
      expect(witchLightningProgress(fight)).toBe(1);
      expect(fight.strikes).toBe(wave / 3);
      fight.reactionPending = true;
      advanceWitchBattle(fight, fight.remaining, position);
      expect(fight.phase).toBe('spin');
      advanceWitchBattle(fight, 2.5, position);
      expect(fight.phase).toBe('spin');
      expect(witchLightningProgress(fight)).toBe(1);
      fight.reactionPending = false;
      advanceWitchBattle(fight, .016, position);
      expect(fight.phase).toBe(wave === WITCH_WAVES ? 'fall' : 'descent');
    } else {
      expect(fight.phase).toBe('recovery');
    }
    advanceWitchBattle(fight, fight.remaining, position);
  }
  expect(fight.phase).toBe('won');
  expect(fight.lives).toBe(3);
});

test('poison timing varies and each attack makes two passes with a new line and a shared hit limit', () => {
  const player = { x: 1, z: 7 };
  const fight = createWitchBattle(player, () => 0);
  expect(fight.poisonWaves).toEqual([2, 4, 7]);
  expect(createWitchBattle(player, () => .99).poisonWaves).toEqual([3, 6, 9]);
  const safe = fight.safe[0];
  finishPhase(fight, safe);
  finishPhase(fight, safe);
  finishPhase(fight, safe);
  finishPhase(fight, player);
  expect(fight.phase).toBe('poisonWarning');
  const [first, second, ...rest] = fight.poison.drops;
  expect(rest.every(drop => drop.z === player.z)).toBe(true);
  expect(second.at).toBeGreaterThan(first.at);
  advanceWitchBattle(fight, fight.remaining, first);
  expect(fight.lives).toBe(3);
  advanceWitchBattle(fight, .01, second);
  expect(fight.lives).toBe(3);
  advanceWitchBattle(fight, second.at, second);
  expect(fight.lives).toBe(2);
  advanceWitchBattle(fight, .1, first);
  expect(fight.lives).toBe(2);
  const moved = { x: 1, z: 11 };
  finishPhase(fight, moved);
  expect(fight.phase).toBe('poisonWarning');
  expect(fight.poison.pass).toBe(2);
  expect(fight.poison.drops[0]).toMatchObject({ x: -first.x, z: moved.z });
  finishPhase(fight, moved);
  finishPhase(fight, fight.poison.drops[0]);
  expect(fight.phase).toBe('warning');
  expect(fight.wave).toBe(2);
  expect(fight.lives).toBe(2);
});

test('leaving a refuge while the floor is electrified costs a life', () => {
  const fight = createWitchBattle({ x: 0, z: 7 });
  finishPhase(fight, fight.safe[0]);
  finishPhase(fight, fight.safe[0]);
  expect(fight.lives).toBe(3);
  advanceWitchBattle(fight, .1, { x: -16, z: 0 });
  expect(fight.lives).toBe(2);
});

test('both characters can show independent shock colors and recover their original materials', () => {
  const player = new THREE.Mesh();
  const witch = new THREE.Mesh();
  const playerMaterial = player.material;
  const witchMaterial = witch.material;
  const flash = createWitchShockFlash(player, witch);
  flash.player();
  flash.update(.25, false);
  expect(player.material.color.getHex()).toBe(0xffffff);
  expect(witch.material).toBe(witchMaterial);
  flash.witch();
  flash.update(.25, false);
  expect(player.material.color.getHex()).toBe(0x56aaff);
  expect(witch.material.color.getHex()).toBe(0xffffff);
  flash.update(.1, true);
  expect(witch.material.color.getHex()).toBe(0x56aaff);
  flash.update(.8, true);
  expect(player.material).toBe(playerMaterial);
  expect(witch.material).toBe(witchMaterial);
  flash.dispose();
});

test('poison flashes the player red and restores the original material between pulses', () => {
  const player = new THREE.Mesh();
  const original = player.material;
  const flash = createWitchShockFlash(player, new THREE.Mesh());
  flash.poison();
  flash.update(.17, false);
  expect(player.material.color.getHex()).toBe(0xff302c);
  flash.update(.08, false);
  expect(player.material).toBe(original);
  flash.update(.08, true);
  expect(player.material.color.getHex()).toBe(0xff302c);
  flash.update(.8, true);
  expect(player.material).toBe(original);
  flash.dispose();
});
