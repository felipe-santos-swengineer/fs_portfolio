import * as THREE from 'three';
import { createReturnPortal } from './lakePortal';
import { LAB_APPS, LAB_ORIGIN, LAB_PORTAL, LAB_RETURN_SITE, LAUNCH_BRIDGE, LAUNCH_PLAZA, ROCKET_PAD, ROCKET_SITE } from './skyLabNavigation';

export function createSkyLab(scene, { box, cylinder, label, lamp, mesh, sphere }) {
  const station = new THREE.Group();
  station.name = 'Base de lançamento FS Lab';
  scene.add(station);
  const { x, z, width, depth } = LAUNCH_PLAZA;
  box(station, width, 1.45, depth, '#17232c', x, -.74, z);
  box(station, width, .14, depth, '#515c63', x, .025, z);
  box(station, LAUNCH_BRIDGE.width, .58, LAUNCH_BRIDGE.depth, '#35424c', LAUNCH_BRIDGE.x, -.25, LAUNCH_BRIDGE.z);
  for (let tile = 0; tile < 8; tile++) {
    box(station, LAUNCH_BRIDGE.width - .18, .035, .53, '#707877', LAUNCH_BRIDGE.x, .067, LAUNCH_BRIDGE.z - 2.2 + tile * .61);
  }
  for (const side of [-1, 1]) {
    const bridgeEdge = LAUNCH_BRIDGE.x + side * (LAUNCH_BRIDGE.width / 2 - .08);
    const plazaEdge = x + side * (width / 2 - .11);
    box(station, .11, .12, LAUNCH_BRIDGE.depth, '#374752', bridgeEdge, .93, LAUNCH_BRIDGE.z);
    box(station, .12, .14, depth, '#374752', plazaEdge, .93, z);
    for (const offset of [-2.35, 0, 2.35]) {
      box(station, .14, .94, .14, '#374752', bridgeEdge, .49, LAUNCH_BRIDGE.z + offset);
    }
    for (const offset of [-4.4, -2.2, 0, 2.2, 4.4]) {
      box(station, .16, .94, .16, '#374752', plazaEdge, .49, z + offset);
    }
    const frontRail = (width - LAUNCH_BRIDGE.width) / 2;
    box(station, frontRail, .14, .13, '#374752', x + side * (LAUNCH_BRIDGE.width / 2 + frontRail / 2), .93, z - depth / 2 + .12);
    for (const offset of [-.8, -1.5, -2.2, -2.9]) {
      box(station, .11, .025, .46, '#edc477', x + side * .93, .11, z + offset);
    }
    lamp(station, x + side * 1.95, 1.55, z - depth / 2 + .4, '#ffc976', 8);
    lamp(station, x + side * (width / 2 - .35), 1.55, z + depth / 2 - .35, '#ffc976', 8);
  }
  box(station, width, .14, .14, '#374752', x, .93, z + depth / 2 - .12);
  for (const offset of [-3.3, 0, 3.3]) box(station, .16, .94, .16, '#374752', x + offset, .49, z + depth / 2 - .12);
  label(station, 'BASE DE LANÇAMENTO', 'Foguete FS Lab', '#f3c572', LAUNCH_BRIDGE.x, 3.05, LAUNCH_BRIDGE.z + .5).scale.set(5.3, 1.45, 1);

  const launchPad = new THREE.Group();
  launchPad.position.set(ROCKET_PAD.x, 0, ROCKET_PAD.z);
  station.add(launchPad);
  cylinder(launchPad, 1.75, .23, '#474d57', 0, .11, 0, 20);
  cylinder(launchPad, 1.52, .05, '#707680', 0, .24, 0, 20);
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2;
    box(launchPad, .25, .045, .25, '#f3c572', Math.cos(angle) * 1.58, .28, Math.sin(angle) * 1.58, true);
  }

  const rocket = new THREE.Group();
  rocket.userData.site = ROCKET_SITE;
  launchPad.add(rocket);
  cylinder(rocket, .68, 2.8, '#ece1c7', 0, 2.17, 0, 20);
  cylinder(rocket, .69, .29, '#a8483c', 0, 1.63, 0, 20);
  mesh(rocket, new THREE.ConeGeometry(.68, 1.42, 20), '#a8483c', 0, 4.28, 0);
  mesh(rocket, new THREE.CylinderGeometry(.51, .38, .5, 20), '#3b4858', 0, .62, 0);
  const windowRim = cylinder(rocket, .38, .14, '#354050', 0, 2.78, .63, 20);
  windowRim.rotation.x = Math.PI / 2;
  const glass = cylinder(rocket, .28, .12, '#79cbdb', 0, 2.78, .72, 20);
  glass.rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const fin = new THREE.Group();
    fin.rotation.y = i * Math.PI * 2 / 3;
    rocket.add(fin);
    box(fin, .14, 1.15, .63, '#a8483c', 0, 1.12, .79).rotation.x = -.46;
  }
  const rocketSign = label(rocket, 'FOGUETE FS LAB', 'E · Embarcar', '#f3c572', 0, 5.55, 0);
  const plume = mesh(rocket, new THREE.ConeGeometry(.38, 2.0, 14), '#ffc76c', 0, -.62, 0, true);
  plume.rotation.z = Math.PI;
  plume.visible = false;

  const lab = new THREE.Group();
  lab.position.set(LAB_ORIGIN.x, LAB_ORIGIN.y, LAB_ORIGIN.z);
  scene.add(lab);
  const cloudMaterial = new THREE.MeshStandardMaterial({ color: '#d9ecfa', roughness: 1, emissive: '#7296b3', emissiveIntensity: .24 });
  const cloudGeometry = new THREE.IcosahedronGeometry(1, 2);
  for (let i = 0; i < 14; i++) {
    const angle = i * Math.PI * 2 / 14;
    const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
    cloud.position.set(Math.cos(angle) * 8.7, -1.9 + Math.sin(i * 2.1) * .35, Math.sin(angle) * 7);
    cloud.scale.set(3.4 + i % 3 * .55, 1.8 + i % 4 * .17, 3.2);
    lab.add(cloud);
  }
  const cloudBase = new THREE.Mesh(cloudGeometry, cloudMaterial);
  cloudBase.position.y = -3.3;
  cloudBase.scale.set(9.5, 2.1, 7.4);
  lab.add(cloudBase);

  const steel = '#355262';
  const stone = '#c2cbd0';
  box(lab, 18, .36, 14, '#758993', 0, -.18, 0);
  box(lab, 17.8, .055, 13.8, stone, 0, -.005, 0);
  for (let x = -8; x <= 8; x += 2) box(lab, .02, .01, 13.8, '#94a7ac', x, .027, 0);
  for (let z = -6; z <= 6; z += 2) box(lab, 17.8, .01, .02, '#94a7ac', 0, .028, z);

  for (const x of [-8.9, 8.9]) {
    box(lab, .18, .13, 14, steel, x, .92, 0);
    for (const z of [-6.8, -3.4, 0, 3.4, 6.8]) box(lab, .16, 1, .16, steel, x, .5, z);
  }
  box(lab, 18, .12, .18, steel, 0, .9, 6.9);
  for (const x of [-8.6, -4.3, 0, 4.3, 8.6]) box(lab, .16, 1, .16, steel, x, .5, 6.9);

  const windows = new THREE.MeshStandardMaterial({ color: '#a8d6e6', transparent: true, opacity: .32, roughness: .3, side: THREE.DoubleSide });
  for (const x of [-8.6, -4.3, 0, 4.3, 8.6]) {
    box(lab, .22, 4.8, .22, steel, x, 2.4, -6.4);
    if (x === 8.6) continue;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(4.12, 2.55, .08), windows);
    pane.position.set(x + 2.15, 2.45, -6.4);
    lab.add(pane);
  }
  box(lab, 17.4, 1.2, .23, '#658493', 0, .6, -6.4);
  for (const y of [1.15, 3.78, 4.75]) box(lab, 17.4, .19, .22, steel, 0, y, -6.4);
  for (const x of [-8.6, 8.6]) {
    box(lab, .22, 4.4, .22, steel, x, 2.2, -1.8);
    box(lab, .23, .2, 4.8, steel, x, 4.5, -4.1).rotation.x = -.075;
    lamp(lab, x * .86, 3.75, -4.9, '#b4efff', 13);
  }
  box(lab, 17.4, .23, .24, steel, 0, 4.4, -1.8);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(17.3, .08, 4.65), windows);
  roof.position.set(0, 4.58, -4.11);
  roof.rotation.x = -.075;
  lab.add(roof);
  label(lab, 'LABORATÓRIO FS LAB', 'Estações de pesquisa', '#c6f2fc', 0, 5.55, -4.1).scale.set(7, 1.7, 1);

  const terminals = LAB_APPS.map(app => {
    const desk = new THREE.Group();
    desk.position.set(app.x, 0, app.z);
    desk.userData.site = app.site;
    lab.add(desk);
    box(desk, 2.36, .16, 1.45, '#eef3ef', 0, 1.12, 0);
    box(desk, 2.03, .96, 1.18, steel, 0, .48, -.08);
    box(desk, 1.16, .68, .12, '#243441', -.22, 1.69, -.36);
    box(desk, 1.01, .5, .05, app.color, -.22, 1.69, -.28, true);
    box(desk, .74, .055, .27, '#394d56', -.22, 1.24, .22);
    const flask = mesh(desk, new THREE.CylinderGeometry(.1, .23, .37, 12), app.color, .76, 1.38, .02);
    flask.material = flask.material.clone();
    flask.material.transparent = true;
    flask.material.opacity = .85;
    cylinder(desk, .1, .19, '#e2f7f6', .76, 1.62, .02, 12);
    cylinder(desk, .105, .05, steel, .76, 1.73, .02, 12);
    label(desk, app.name, 'E · Abrir aplicação', app.color, 0, 2.82, .2).scale.set(3.7, .98, 1);
    return desk;
  });
  const bench = new THREE.Group();
  bench.position.set(-6.65, 0, 3.5);
  lab.add(bench);
  box(bench, 2.5, .14, .95, '#eef3ef', 0, 1.08, 0);
  for (const x of [-.95, .95]) box(bench, .11, 1.07, .73, steel, x, .53, 0);
  sphere(bench, .34, '#68d2bd', -.65, 1.47, 0);
  cylinder(bench, .11, .34, '#b6edf0', -.65, 1.81, 0, 12);
  box(bench, .13, .85, .13, steel, .46, 1.56, 0);
  box(bench, .52, .085, .1, steel, .2, 1.75, 0);
  cylinder(bench, .062, .66, '#aedce6', .13, 1.69, .03, 10);

  const { portal } = createReturnPortal(lab, LAB_PORTAL.x - LAB_ORIGIN.x, 0, LAB_PORTAL.z - LAB_ORIGIN.z);
  portal.userData.site = LAB_RETURN_SITE;
  return { rocket, rocketSign, plume, lab, portal, terminals };
}
