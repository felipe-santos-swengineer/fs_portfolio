import {
  DRAGON_BREATH_SECONDS, DRAGON_FIRE_RADIUS, DRAGON_RECOVERY, DRAGON_SCENE_DURATION, DRAGON_SPIT_SECONDS,
  aimDragonBreath, dragonAttackJaw, dragonBodyYaw, dragonRecoveryComplete, dragonSceneLineAt, dragonWaveReached,
} from './dragonScene';
import dialogue from './dragonDialogue.json';
import * as THREE from 'three';
import { createElderDragon } from './ElderDragon';
import { DRAGON_VOICES } from '../audio/dragonVoices';

test('the encounter wakes the dragon before speaking in the selected language', () => {
  expect(dragonSceneLineAt(0)).toBe(-1);
  expect(dragonSceneLineAt(5.9)).toBe(-1);
  expect(dragonSceneLineAt(6)).toBe(0);
  expect(dragonSceneLineAt(14.9)).toBe(0);
  expect(dragonSceneLineAt(15)).toBe(1);
  expect(dragonSceneLineAt(24.9)).toBe(1);
  expect(dragonSceneLineAt(25)).toBe(2);
  expect(DRAGON_SCENE_DURATION - 25).toBeGreaterThan(9.47);
  expect(dialogue['pt-BR']).toHaveLength(3);
  expect(dialogue['en-US']).toHaveLength(3);
});

test('the Elder turns its body only when the player leaves the frontal arc', () => {
  expect(dragonBodyYaw(0, Math.PI / 4, .05, false)).toBe(0);
  expect(dragonBodyYaw(0, Math.PI / 2, .05, false)).toBeGreaterThan(0);
  expect(dragonBodyYaw(0, -Math.PI / 2, .05, false)).toBeLessThan(0);
  expect(dragonBodyYaw(0, Math.PI, .05, true)).toBeCloseTo(2 * Math.PI / 3);
  expect(dragonBodyYaw(Math.PI - .1, -Math.PI + .1, .05, false)).toBe(Math.PI - .1);
});

test('the ground cone follows the combined body and head rotation', () => {
  const scene = new THREE.Scene();
  const dragon = createElderDragon(scene);
  const cone = new THREE.Group();
  const origin = new THREE.Vector3();
  const forward = new THREE.Vector3();
  dragon.group.rotation.y = Math.PI / 3;
  dragon.head.rotation.y = Math.PI / 6;
  aimDragonBreath(dragon.head, cone, origin, forward);
  expect(cone.rotation.y).toBeCloseTo(Math.PI / 2);
  expect(cone.position.y).toBe(0);
  expect(cone.position.x).toBeGreaterThan(0);
  dragon.head.rotation.y = -Math.PI / 3;
  aimDragonBreath(dragon.head, cone, origin, forward);
  expect(cone.rotation.y).toBeCloseTo(0);
});

test('the jaw opens at launch and stays open for the fire breath', () => {
  expect(dragonAttackJaw(0, -1, false)).toBe(0);
  expect(dragonAttackJaw(DRAGON_SPIT_SECONDS, -1, false)).toBeGreaterThan(0);
  expect(dragonAttackJaw(0, .6, false)).toBe(dragonAttackJaw(0, 0, false));
  expect(dragonAttackJaw(0, DRAGON_BREATH_SECONDS, false)).toBe(0);
  expect(dragonAttackJaw(0, .6, true)).toBeGreaterThan(0);
});

test('the fire wave only hits in its expanding band up to the cone radius', () => {
  expect(dragonWaveReached(8, 5, 7)).toBe(false);
  expect(dragonWaveReached(8, 7, 9)).toBe(true);
  expect(dragonWaveReached(8, 10, 11)).toBe(false);
  expect(dragonWaveReached(DRAGON_FIRE_RADIUS, 26, DRAGON_FIRE_RADIUS)).toBe(true);
  expect(dragonWaveReached(DRAGON_FIRE_RADIUS + .1, 26, DRAGON_FIRE_RADIUS)).toBe(false);
});

test('recovery ends on its own or after three hits in the current window', () => {
  expect(dragonRecoveryComplete(DRAGON_RECOVERY.seconds - .1, 2)).toBe(false);
  expect(dragonRecoveryComplete(DRAGON_RECOVERY.seconds, 0)).toBe(true);
  expect(dragonRecoveryComplete(1, 3)).toBe(true);
  expect(dragonRecoveryComplete(0, 0)).toBe(false);
});


test('the Elder has articulated head, jaw, wings and local voices', () => {
  const scene=new THREE.Scene(),dragon=createElderDragon(scene);
  expect(scene.children).toContain(dragon.group);
  expect(dragon.head.parent).toBe(dragon.body);
  expect(dragon.jaw.parent).toBe(dragon.head);
  expect(dragon.wings).toHaveLength(2);
  expect(dragon.tail.length).toBeGreaterThan(3);
  for(const locale of ['pt-BR','en-US']) {
    expect(DRAGON_VOICES[locale].clips.map(c=>c.text)).toEqual(dialogue[locale]);
    expect(DRAGON_VOICES[locale].clips.every(c=>c.src.includes(locale==='en-US'?'finevoice':'elevenlabs'))).toBe(true);
  }
});
