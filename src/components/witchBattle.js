import { attachCombatFlash, groundDangerGeometry } from './combatFeedback';
import * as THREE from 'three';
import { createWitchWaterMaterial } from './witchWater';

export const WITCH_LIVES = 3;
export const WITCH_LIGHTNING_HITS = 3;
export const WITCH_GHOST_COUNT = WITCH_LIGHTNING_HITS - 1;
const WAVES_PER_STRIKE = 3;
export const WITCH_WAVES = WITCH_LIGHTNING_HITS * WAVES_PER_STRIKE;
const CELL_SIZE = 4;
const COLUMNS = 9;
const POISON_WARNING = 1.4;
const POISON_INTERVAL = .16;
const POISON_COUNT = 15;
const POISON_RADIUS = 1.65;
const POISON_LIFETIME = .95;
const POISON_FALL = .24;
const POISON_TRAVEL = (POISON_COUNT - 1) * POISON_INTERVAL;
const GROUND_CAST = .42;
const timings = {
  warning: 4.5, shock: 2.4, recovery: 1.25, ascent: 1.2, strike: .65, spin: 5,
  groundCast: GROUND_CAST, descent: 1.2, fall: 1.45,
  poisonWarning: POISON_WARNING, poison: POISON_TRAVEL + POISON_FALL + POISON_LIFETIME,
};
const cells = Array.from({ length: COLUMNS * 12 }, (_, index) => ({
  index,
  x: (index % COLUMNS) * CELL_SIZE - 16,
  z: Math.floor(index / COLUMNS) * CELL_SIZE - 22,
}));

function safeCells(position, wave) {
  const distance = cell => Math.hypot(position.x - cell.x, position.z - cell.z);
  // Always offer a reachable refuge, including when the player is at a wall.
  const near = cells.filter(cell => Math.abs(cell.x) <= 12 && Math.abs(cell.z) <= 18
    && distance(cell) >= 5 && distance(cell) <= 11);
  const ahead = near.filter(cell => cell.z <= position.z - 2);
  const reachable = ahead.length ? ahead : near;
  reachable.sort((a, b) => Math.abs(a.x - position.x) - Math.abs(b.x - position.x));
  const first = reachable[(wave - 1) % Math.min(2, reachable.length)];
  const others = cells.filter(cell => Math.abs(cell.x) <= 12 && Math.abs(cell.z) <= 18
    && Math.hypot(cell.x - first.x, cell.z - first.z) >= 9);
  const second = others[wave * 13 % others.length];
  const third = others.find(cell => Math.hypot(cell.x - second.x, cell.z - second.z) >= 9);
  return [first, second, third];
}

export function isWitchRefuge(safe, position) {
  return safe.some(cell => Math.abs(position.x - cell.x) <= CELL_SIZE / 2
    && Math.abs(position.z - cell.z) <= CELL_SIZE / 2);
}

export function createWitchBattle(position, random = Math.random) {
  const poisonWaves = [2 + Math.floor(random() * 2), 4 + Math.floor(random() * 3), 7 + Math.floor(random() * 3)];
  return {
    phase: 'warning', wave: 1, lives: WITCH_LIVES, strikes: 0, remaining: timings.warning,
    safe: safeCells(position, 1), hit: false, reactionPending: false, poisonWaves, poison: null,
  };
}

export function witchGroundCastProgress(battle) {
  if (battle.phase === 'groundCast') return .45 * (1 - battle.remaining / GROUND_CAST);
  if (battle.phase === 'shock') return Math.min(1, .45 + (timings.shock - battle.remaining) / .55);
  return 0;
}

export function witchLightningProgress(battle) {
  if (battle.phase === 'strike' || battle.phase === 'spin') return 1;
  if (battle.phase === 'ascent') return 1 - battle.remaining / timings.ascent;
  if (battle.phase === 'descent') return battle.remaining / timings.descent;
  if (battle.phase === 'fall') return battle.remaining / timings.fall;
  return 0;
}

export function witchGhostPoint(index, x, z) {
  const yaw = (index + 1) * Math.PI / 2;
  return {
    x: THREE.MathUtils.clamp(x * Math.cos(yaw) + z * (16 / 21) * Math.sin(yaw), -16, 16),
    z: THREE.MathUtils.clamp(z * Math.cos(yaw) - x * (21 / 16) * Math.sin(yaw), -21, 21),
  };
}

export function witchPoisonRoute(position, origin, reserved = new Set()) {
  const x = THREE.MathUtils.clamp(position.x, -16, 16);
  const z = THREE.MathUtils.clamp(position.z, -21, 21);
  const step = Math.PI / 4;
  const nearest = Math.round(Math.atan2(z - origin.z, x - origin.x) / step);
  const bearing = [0, 1, -1, 2, -2].map(offset => (nearest + offset + 8) % 8)
    .find(candidate => !reserved.has(candidate));
  reserved.add(bearing);
  const dx = Math.round(Math.cos(bearing * step));
  const dz = Math.round(Math.sin(bearing * step));
  // Clip the attack line to the courtyard, with the target on the line and the start on the attacker's side.
  const reach = (coordinate, velocity, edge) => velocity === 0 ? Infinity : edge - Math.sign(velocity) * coordinate;
  const before = Math.min(reach(x, -dx, 16), reach(z, -dz, 21));
  const after = Math.min(reach(x, dx, 16), reach(z, dz, 21));
  return Array.from({ length: POISON_COUNT }, (_, index) => {
    const along = THREE.MathUtils.lerp(-before, after, index / (POISON_COUNT - 1));
    return { x: x + along * dx, z: z + along * dz, at: POISON_FALL + index * POISON_INTERVAL };
  });
}

function createPoisonSweep(position, across, direction, pass, ghostCount, origins, hit = false) {
  const reserved = new Set();
  const fallback = across ? { x: -direction * 16, z: position.z } : { x: position.x, z: -direction * 21 };
  const drops = witchPoisonRoute(position, origins?.[0] ?? fallback, reserved);
  return {
    elapsed: 0, across, direction, pass, hit, drops,
    echoes: Array.from({ length: Math.min(ghostCount, WITCH_GHOST_COUNT) }, (_, index) =>
      witchPoisonRoute(position, origins?.[index + 1] ?? witchGhostPoint(index, fallback.x, fallback.z), reserved)),
  };
}

function startWitchWave(battle, position, origins) {
  battle.wave++;
  battle.safe = safeCells(position, battle.wave);
  battle.hit = false;
  battle.poison = null;
  if (battle.poisonWaves.includes(battle.wave)) {
    const across = battle.poisonWaves.indexOf(battle.wave) !== 1;
    const direction = (across ? position.x : position.z) < 0 ? -1 : 1;
    battle.poison = createPoisonSweep(position, across, direction, 1, battle.strikes, origins);
    return 'poisonWarning';
  }
  return 'warning';
}

export function witchPoisonProgress(battle) {
  return battle.phase === 'poisonWarning'
    ? 1 - battle.remaining / POISON_WARNING
    : Math.min(1, battle.poison.elapsed / POISON_TRAVEL);
}

export function advanceWitchBattle(battle, dt, position, origins) {
  if (!timings[battle.phase]) return;
  battle.remaining -= dt;
  if (battle.phase === 'poison') {
    const sweep = battle.poison;
    const previous = sweep.elapsed;
    sweep.elapsed += dt;
    const crossesPlayer = drops => drops.some(drop => drop.at <= sweep.elapsed
      && drop.at + POISON_LIFETIME > previous
      && Math.hypot(position.x - drop.x, position.z - drop.z) <= POISON_RADIUS);
    if (!sweep.hit && (crossesPlayer(sweep.drops) || sweep.echoes.some(crossesPlayer))) {
      sweep.hit = true;
      battle.lives--;
      if (!battle.lives) {
        battle.phase = 'lost';
        return;
      }
    }
  }
  if (battle.phase === 'spin' && !battle.reactionPending) battle.remaining = 0;
  if (battle.remaining <= 0) {
    if (battle.phase === 'warning') battle.phase = 'groundCast';
    else if (battle.phase === 'groundCast') battle.phase = 'shock';
    else if (battle.phase === 'shock') battle.phase = battle.wave % WAVES_PER_STRIKE === 0 ? 'ascent' : 'recovery';
    else if (battle.phase === 'ascent') {
      battle.phase = 'strike';
      battle.strikes++;
    } else if (battle.phase === 'strike' && battle.reactionPending) battle.phase = 'spin';
    else if (battle.phase === 'strike' || battle.phase === 'spin') battle.phase = battle.strikes === WITCH_LIGHTNING_HITS ? 'fall' : 'descent';
    else if (battle.phase === 'fall') battle.phase = 'won';
    else if (battle.phase === 'poisonWarning') battle.phase = 'poison';
    else if (battle.phase === 'poison' && battle.poison.pass === 1) {
      const { across, direction, hit } = battle.poison;
      battle.phase = 'poisonWarning';
      battle.poison = createPoisonSweep(position, across, -direction, 2, battle.strikes, origins, hit);
    } else if (battle.phase === 'poison') {
      battle.phase = 'warning';
      battle.safe = safeCells(position, battle.wave);
      battle.poison = null;
    } else battle.phase = startWitchWave(battle, position, origins);
    battle.remaining = timings[battle.phase] ?? 0;
  }
  if (battle.phase === 'shock' && !battle.hit && !isWitchRefuge(battle.safe, position)) {
    battle.hit = true;
    battle.lives--;
    if (!battle.lives) battle.phase = 'lost';
  }
}

export function createWitchPoison(scene, ghostIndex = null) {
  const trail = new THREE.Group();
  trail.visible = false;
  const { geometry, pool, outlineGeometry, outline } = groundDangerGeometry(POISON_RADIUS);
  const splashGeometry = new THREE.SphereGeometry(.22, 8, 6);
  const splashMaterial = new THREE.MeshBasicMaterial({ color: ghostIndex === null ? '#7dff28' : '#bfa9ff' });
  const markers = Array.from({ length: POISON_COUNT }, () => {
    const marker = new THREE.Group();
    const surface = new THREE.Mesh(geometry, pool);
    surface.renderOrder = 3;
    const ring = new THREE.Mesh(outlineGeometry, outline);
    ring.renderOrder = 4;
    ring.position.y = .004;
    const splash = new THREE.Mesh(splashGeometry, splashMaterial);
    marker.add(surface, ring, splash);
    trail.add(marker);
    const spill = new THREE.Mesh(splashGeometry, splashMaterial);
    spill.position.y = .012;
    spill.scale.set(2.1, .08, 1.45);
    marker.add(spill);
    return { marker, surface, ring, splash, spill, origin: new THREE.Vector3() };
  });
  scene.add(trail);
  return (battle, spout, reduced) => {
    const warning = battle.phase === 'poisonWarning';
    const drops = ghostIndex === null ? battle.poison?.drops : battle.poison?.echoes[ghostIndex];
    trail.visible = Boolean(drops && (warning || battle.phase === 'poison'));
    if (!trail.visible) return;
    markers.forEach(({ marker, surface, ring, splash, spill, origin }, index) => {
      const drop = drops[index];
      const age = battle.poison.elapsed - drop.at;
      marker.position.set(drop.x, .045, drop.z);
      const active = !warning && age >= 0 && age < POISON_LIFETIME;
      const falling = !warning && age >= -POISON_FALL && age < 0;
      if (falling && !splash.visible) origin.copy(spout).sub(marker.position);
      const progress = THREE.MathUtils.clamp(1 + age / POISON_FALL, 0, 1);
      splash.position.copy(origin).multiplyScalar(1 - progress);
      splash.scale.set(.75, reduced ? 1 : 2 + progress, .75);
      splash.visible = falling;
      marker.visible = warning || active || splash.visible;
      surface.visible = active;
      ring.visible = warning || active;
      spill.visible = active;
    });
  };
}

export function createWitchBattleFloor(scene) {
  const floor = new THREE.Group();
  floor.visible = false;
  scene.add(floor);
  const tile = new THREE.PlaneGeometry(CELL_SIZE, CELL_SIZE);
  tile.rotateX(-Math.PI / 2);
  const waterMaterial = createWitchWaterMaterial(scene);
  const waterGeometry = new THREE.PlaneGeometry(35.6, 47.6);
  waterGeometry.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(waterGeometry, waterMaterial);
  water.position.y = .014;
  floor.add(water);

  const droplets = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshBasicMaterial({ color: '#b8e5ff', transparent: true, opacity: .72, depthWrite: false }),
    28,
  );
  droplets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  droplets.frustumCulled = false;
  droplets.visible = false;
  droplets.renderOrder = 2;
  floor.add(droplets);
  const droplet = new THREE.Object3D();

  const pads = Array.from({ length: 3 }, () => {
    const pad = new THREE.Group();
    const surface = new THREE.Mesh(tile, new THREE.MeshBasicMaterial({ color: '#1fc26e', transparent: true, opacity: .54, depthWrite: false }));
    surface.position.y = .025;
    pad.add(surface);
    const edge = new THREE.MeshBasicMaterial({ color: '#afffbd' });
    for (const side of [-1, 1]) {
      const horizontal = new THREE.Mesh(new THREE.BoxGeometry(CELL_SIZE, .035, .075), edge);
      horizontal.position.set(0, .04, side * CELL_SIZE / 2);
      const vertical = new THREE.Mesh(new THREE.BoxGeometry(.075, .035, CELL_SIZE), edge);
      vertical.position.set(side * CELL_SIZE / 2, .04, 0);
      pad.add(horizontal, vertical);
    }
    floor.add(pad);
    return pad;
  });

  function update(battle) {
    floor.visible = battle.phase !== 'won' && battle.phase !== 'lost';
    if (!floor.visible) return;
    pads.forEach((pad, index) => {
      const { x, z } = battle.safe[index];
      pad.position.set(x, 0, z);
      waterMaterial.uniforms.refuges.value[index].set(x, z);
    });
  }
  function animate(time, reduced, battle, impact, raining) {
    const uniforms = waterMaterial.uniforms;
    const elapsed = battle.phase === 'shock' ? Math.max(0, timings.shock - battle.remaining) : -1;
    uniforms.time.value = reduced ? 0 : time;
    uniforms.rain.value = Number(raining);
    uniforms.reduced.value = reduced;
    uniforms.shock.value = elapsed;
    uniforms.impact.value.set(impact.x, impact.z);

    droplets.visible = !reduced && elapsed >= 0 && elapsed < .58;
    if (!droplets.visible) return;
    droplets.position.set(impact.x, 0, impact.z);
    droplets.material.opacity = .72 * (1 - elapsed / .58);
    for (let i = 0; i < droplets.count; i++) {
      const angle = i * 2.399963;
      const distance = elapsed * (2 + (i % 6) * .55);
      const height = Math.max(.04, elapsed * (2.4 + (i % 4) * .8) - 7 * elapsed * elapsed);
      droplet.position.set(Math.cos(angle) * distance, height, Math.sin(angle) * distance);
      droplet.scale.set(.035, .10, .035).multiplyScalar(1 + (i % 3) * .24);
      droplet.updateMatrix();
      droplets.setMatrixAt(i, droplet.matrix);
    }
    droplets.instanceMatrix.needsUpdate = true;
  }
  return { update, animate };
}

export function createWitchLightning(scene, groundStrike = false, lightEnabled = true) {
  const bolt = new THREE.Group();
  bolt.visible = false;
  const material = new THREE.MeshBasicMaterial({ color: '#d1f5ff', fog: false });
  const points = [[0, 1, 0], [.75, 2.6, .2], [-.35, 4.5, -.28], [.7, 6.7, 0], [.05, 9, .35], [1.2, 13, .1]]
    .map(point => new THREE.Vector3(...point));
  const up = new THREE.Vector3(0, 1, 0);
  const haloMaterial = groundStrike ? new THREE.MeshBasicMaterial({
    color: '#4897ff', transparent: true, opacity: .28, depthWrite: false,
    blending: THREE.AdditiveBlending, fog: false,
  }) : null;
  const addSegment = (start, end, width) => {
    const direction = end.clone().sub(start);
    const segment = new THREE.Mesh(new THREE.CylinderGeometry(width * .75, width, direction.length(), 5), material);
    segment.position.copy(start).lerp(end, .5);
    segment.quaternion.setFromUnitVectors(up, direction.normalize());
    bolt.add(segment);
    if (haloMaterial) {
      const halo = new THREE.Mesh(segment.geometry, haloMaterial);
      halo.position.copy(segment.position);
      halo.quaternion.copy(segment.quaternion);
      halo.scale.set(3.3, 1, 3.3);
      bolt.add(halo);
    }
  };
  points.slice(1).forEach((point, index) => {
    addSegment(points[index], point, groundStrike ? .063 : .13);
    if (groundStrike && index > 0 && index < 4) {
      const side = index % 2 === 0 ? 1 : -1;
      const fork = point.clone().add(new THREE.Vector3(side * .56, -.56, .36));
      const tip = fork.clone().add(new THREE.Vector3(side * .55, -.57, -.28));
      addSegment(point, fork, .035);
      addSegment(fork, tip, .019);
    }
  });
  if (lightEnabled) {
    const light = new THREE.PointLight('#8bd6ff', 55, 12);
    light.position.y = 1;
    bolt.add(light);
  }
  scene.add(bolt);
  return bolt;
}

export function createWitchGroundLightning(scene, lightEnabled = true) {
  const bolt = createWitchLightning(scene, true, lightEnabled);
  const localStart = new THREE.Vector3(0, 1, 0);
  const localDirection = new THREE.Vector3(1.2, 12, .1);
  const length = localDirection.length();
  localDirection.normalize();
  const direction = new THREE.Vector3();
  const offset = new THREE.Vector3();
  return (visible, hand, impact) => {
    bolt.visible = visible;
    if (!visible) return;
    direction.subVectors(hand, impact);
    const scale = direction.length() / length;
    bolt.quaternion.setFromUnitVectors(localDirection, direction.normalize());
    bolt.scale.setScalar(scale);
    offset.copy(localStart).multiplyScalar(scale).applyQuaternion(bolt.quaternion);
    bolt.position.copy(impact).sub(offset);
  };
}

export function createWitchShockFlash(player, witch) {
  const white = new THREE.MeshBasicMaterial({ color: '#fff' });
  const blue = new THREE.MeshBasicMaterial({ color: '#56aaff' });
  const red = new THREE.MeshBasicMaterial({ color: '#ff302c' });
  const duration = .8;
  let poisoned = false;

  const attach = character => attachCombatFlash(character, duration, (elapsed, reduced) =>
    !reduced && Math.floor(elapsed / .2) % 2 === 0 ? white : blue);
  const playerFlash = attachCombatFlash(player, duration, (elapsed, reduced) => poisoned
    ? (reduced || Math.floor(elapsed / .16) % 2 === 0 ? red : null)
    : (!reduced && Math.floor(elapsed / .2) % 2 === 0 ? white : blue));
  const witchFlash = attach(witch);
  function reset() {
    playerFlash.reset();
    witchFlash.reset();
    poisoned = false;
  }
  return {
    player() { poisoned = false; playerFlash.trigger(); },
    poison() { poisoned = true; playerFlash.trigger(); },
    witch: witchFlash.trigger,
    update(dt, reduced) {
      playerFlash.update(dt, reduced);
      witchFlash.update(dt, reduced);
    },
    reset,
    dispose() {
      reset();
      white.dispose();
      blue.dispose();
      red.dispose();
    },
  };
}
