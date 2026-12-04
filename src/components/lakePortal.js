import * as THREE from 'three';
import { dungeonPortalLabel } from './dungeonI18n';

export const LAKE_PORTAL_Z = 34;
export const nearLakePortal = (position, portal = {x:0,z:LAKE_PORTAL_Z}) => Math.hypot(position.x-portal.x, position.z-portal.z) < 3.6;
export const touchingLakePortal = (position, portal = {x:0,z:LAKE_PORTAL_Z}) => Math.hypot(position.x-portal.x, position.z-portal.z) <= 2.1;

export function createReturnPortal(parent, x, y, z) {
  const portal = new THREE.Group();
  portal.position.set(x, y, z);
  parent.add(portal);
  const mesh = (geometry, material, height) => {
    const object = new THREE.Mesh(geometry, material);
    object.position.y = height;
    portal.add(object);
    return object;
  };
  mesh(new THREE.CylinderGeometry(2.1, 2.1, .25, 24), new THREE.MeshStandardMaterial({ color: '#4a5268', roughness: .85 }), .3);
  mesh(new THREE.TorusGeometry(1.65, .2, 12, 40), new THREE.MeshStandardMaterial({
    color: '#86c9e7', roughness: .85, emissive: '#86c9e7', emissiveIntensity: 1.1,
  }), 2.25);
  mesh(new THREE.CircleGeometry(1.46, 40), new THREE.MeshBasicMaterial({
    color: '#5b8fd5', transparent: true, opacity: .8, side: THREE.DoubleSide,
  }), 2.25);
  const light = new THREE.PointLight('#78aaff', 14, 8);
  light.position.set(0, 2, 1);
  portal.add(light);
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const context = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
  sign.position.y = 4.8;
  sign.scale.set(5, 1.25, 1);
  portal.add(sign);
  const setLanguage = language => {
    context.fillStyle = '#201d20'; context.fillRect(0, 0, 512, 128);
    context.strokeStyle = '#8ecce4'; context.lineWidth = 5; context.strokeRect(4, 4, 504, 120);
    context.fillStyle = '#f4e3c2'; context.textAlign = 'center'; context.font = 'bold 34px sans-serif';
    context.fillText(dungeonPortalLabel(language), 256, 78);
    texture.needsUpdate = true;
  };
  portal.userData.setLanguage = setLanguage;
  return { portal, setLanguage, texture };
}
