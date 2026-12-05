import * as THREE from 'three';
import { createCourtyardWitch } from './courtyardWitch';
import {
  createWitchGroundLightning, createWitchPoison, isWitchRefuge, witchGhostPoint,
  witchPoisonProgress, WITCH_GHOST_COUNT,
} from './witchBattle';

export function createWitchGhosts(scene, shapes) {
  const hand = new THREE.Vector3();
  const impact = new THREE.Vector3();
  const destination = new THREE.Vector3();
  const tint = new THREE.Color('#9b84ff');
  const mischief = new THREE.Color('#557ce0');
  const materials = new Map();
  const ghosts = Array.from({ length: WITCH_GHOST_COUNT }, (_, index) => {
    const witch = createCourtyardWitch(scene, shapes);
    witch.root.traverse(object => {
      if (!object.isMesh) return;
      const original = object.material;
      if (!materials.has(original)) {
        const ghost = original.clone();
        ghost.color.lerp(tint, .66);
        ghost.emissive.copy(mischief);
        ghost.emissiveIntensity = .48;
        ghost.transparent = true;
        ghost.opacity = .45;
        ghost.depthWrite = false;
        materials.set(original, ghost);
      }
      object.material = materials.get(original);
    });
    return {
      ...witch,
      emergence: new THREE.Vector3(),
      emergedAt: 0,
      poisonApproach: new THREE.Vector3(),
      route: null,
      updatePoison: createWitchPoison(scene, index),
      updateLightning: createWitchGroundLightning(scene, false),
    };
  });
  const idle = { phase: 'idle', poison: null };
  const hideGhost = ghost => {
    ghost.root.visible = false;
    ghost.route = null;
    ghost.updatePoison(idle);
    ghost.updateLightning(false);
  };
  const hide = () => ghosts.forEach(hideGhost);
  const update = (battle, witch, player, lightningImpact, pose, bolt, pour, reduced, time, dt) => {
    const active = battle.phase !== 'won' && battle.phase !== 'lost';
    const casting = battle.phase === 'groundCast' || battle.phase === 'shock';
    const poisoning = battle.phase === 'poisonWarning' || battle.phase === 'poison';
    ghosts.forEach((ghost, index) => {
      if (!active || index >= battle.strikes) {
        if (ghost.root.visible) hideGhost(ghost);
        return;
      }
      if (!ghost.root.visible) {
        ghost.emergence.copy(witch.root.position);
        ghost.root.position.copy(ghost.emergence);
        ghost.emergedAt = time;
        ghost.root.visible = true;
      }
      const { x, z } = witchGhostPoint(index, witch.root.position.x, witch.root.position.z);
      destination.set(x, witch.root.position.y, z);
      const route = poisoning ? battle.poison.echoes[index] : null;
      if (route) {
        if (ghost.route !== route) ghost.poisonApproach.copy(ghost.root.position);
        const first = route[0], last = route[route.length - 1];
        const progress = witchPoisonProgress(battle);
        if (battle.phase === 'poisonWarning') {
          destination.set(first.x, 2.4, first.z);
          ghost.root.position.lerpVectors(ghost.poisonApproach, destination, progress);
        } else {
          ghost.root.position.set(THREE.MathUtils.lerp(first.x, last.x, progress), 2.4,
            THREE.MathUtils.lerp(first.z, last.z, progress));
        }
      } else if (time - ghost.emergedAt < .8) {
        const progress = reduced ? 1 : THREE.MathUtils.smoothstep(time - ghost.emergedAt, 0, .8);
        ghost.root.position.lerpVectors(ghost.emergence, destination, progress);
      } else {
        ghost.root.position.lerp(destination, reduced ? 1 : 1 - Math.exp(-7 * dt));
      }
      ghost.route = route;
      ghost.root.rotation.copy(witch.root.rotation);
      ghost.root.rotation.y = Math.atan2(player.x - ghost.root.position.x, player.z - ghost.root.position.z);
      ghost.head.rotation.copy(witch.head.rotation);
      ghost.cloak.rotation.copy(witch.cloak.rotation);
      ghost.mouth.scale.y = witch.mouth.scale.y;
      if (casting) {
        const point = witchGhostPoint(index, lightningImpact.x, lightningImpact.z);
        impact.set(point.x, lightningImpact.y, point.z);
        const refuge = battle.safe.find(cell => isWitchRefuge([cell], impact));
        if (refuge) impact.x = refuge.x + 2.6;
      }
      ghost.poseAttack(pose, pour);
      ghost.updatePoison(battle, poisoning ? ghost.spout.getWorldPosition(hand) : undefined, reduced);
      if (bolt) ghost.updateLightning(true, ghost.castingHand.getWorldPosition(hand), impact);
      else ghost.updateLightning(false);
    });
  };
  return { hide, update, origins: ghosts.map(ghost => ghost.root.position) };
}
