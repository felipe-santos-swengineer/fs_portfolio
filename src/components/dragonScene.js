// Leave a reading pause after the longer recording for each line (7.01s, 7.48s and 9.47s).
export const DRAGON_SCENE_PHASES = [{ start: 6, line: 0 }, { start: 15, line: 1 }, { start: 25, line: 2 }];
export const DRAGON_SCENE_DURATION = 37;
export const DRAGON_VOICE_HOLD_LIMIT = 12;
export function dragonSceneLineAt(seconds) {
  return DRAGON_SCENE_PHASES.reduce((line, phase) => seconds >= phase.start ? phase.line : line, -1);
}

const DRAGON_FRONT_ARC = Math.PI / 3;

export function dragonBodyYaw(currentYaw, targetYaw, dt, reducedMotion) {
  const difference = targetYaw - currentYaw;
  const offset = Math.atan2(Math.sin(difference), Math.cos(difference));
  const beyondFront = Math.max(0, Math.abs(offset) - DRAGON_FRONT_ARC);
  return currentYaw + Math.sign(offset) * beyondFront * (reducedMotion ? 1 : 1 - Math.exp(-3 * dt));
}

export function aimDragonBreath(head, cone, origin, forward) {
  head.localToWorld(origin.set(0, .18, .66));
  head.getWorldDirection(forward);
  cone.position.set(origin.x, 0, origin.z);
  cone.rotation.y = Math.atan2(forward.x, forward.z);
}

export const DRAGON_SPIT_SECONDS = .65;
export const DRAGON_BREATH_SECONDS = 1.15;
export const DRAGON_FIRE_RADIUS = 27;
export const DRAGON_STOMP = { triggerRadius: 14.5, jumpSeconds: 1.2, waveSeconds: 1.55, cooldown: 6, recoveryGrace: 3 };
export const DRAGON_RECOVERY = { seconds: 12, hits: 3 };

export function dragonRecoveryComplete(elapsed, hits) {
  return elapsed >= DRAGON_RECOVERY.seconds || hits >= DRAGON_RECOVERY.hits;
}

export function dragonWaveReached(distance, previousRadius, currentRadius) {
  return distance >= previousRadius * .9 && distance <= currentRadius;
}

export function dragonAttackJaw(spitRemaining, breathElapsed, reducedMotion) {
  const spitOpening = spitRemaining > 0
    ? (reducedMotion ? .29 : .42 * (spitRemaining / DRAGON_SPIT_SECONDS) ** 2) : 0;
  const breathOpening = breathElapsed >= 0 && breathElapsed < DRAGON_BREATH_SECONDS
    ? (reducedMotion ? .38 : .54 * Math.min(1, (DRAGON_BREATH_SECONDS - breathElapsed) / .33)) : 0;
  return Math.max(spitOpening, breathOpening);
}
