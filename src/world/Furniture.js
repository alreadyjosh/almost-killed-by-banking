import * as THREE from 'three';

const deskMat   = new THREE.MeshStandardMaterial({ color: 0xd0d0d0, roughness: 0.4 });
const legMat    = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.6 });
const bezelMat  = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3 });
const standMat  = new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.5, roughness: 0.3 });
const chairMat  = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.8 });
const metalMat  = new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.6, roughness: 0.4 });
const dividerMat = new THREE.MeshStandardMaterial({ color: 0x777777, roughness: 0.9 });

const screenOn  = new THREE.MeshStandardMaterial({ color: 0x1a2a3a, emissive: 0x0a1828, emissiveIntensity: 0.8 });
const screenOff = new THREE.MeshStandardMaterial({ color: 0x0a0a0f });

const deskGeo    = new THREE.BoxGeometry(1.4, 0.03, 0.7);
const legGeo     = new THREE.BoxGeometry(0.04, 0.72, 0.5);
const footGeo    = new THREE.BoxGeometry(0.04, 0.02, 0.7);
const monitorGeo = new THREE.BoxGeometry(0.50, 0.30, 0.02);
const screenGeo  = new THREE.BoxGeometry(0.46, 0.26, 0.005);
const neckGeo    = new THREE.BoxGeometry(0.03, 0.12, 0.03);
const baseGeo    = new THREE.BoxGeometry(0.14, 0.01, 0.10);
const seatGeo    = new THREE.BoxGeometry(0.44, 0.05, 0.44);
const backGeo    = new THREE.BoxGeometry(0.44, 0.45, 0.04);
const poleGeo    = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6);
const wheelBase  = new THREE.CylinderGeometry(0.22, 0.22, 0.02, 6);

export function createDesk() {
  const g = new THREE.Group();
  const surface = new THREE.Mesh(deskGeo, deskMat);
  surface.position.y = 0.74;
  surface.castShadow = true;
  surface.receiveShadow = true;
  g.add(surface);

  [-0.6, 0.6].forEach(x => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, 0.36, 0);
    leg.castShadow = true;
    g.add(leg);
    const foot = new THREE.Mesh(footGeo, legMat);
    foot.position.set(x, 0.01, 0);
    g.add(foot);
  });
  return g;
}

export function createMonitors(on = true, facing = 1) {
  const g = new THREE.Group();
  const mat = on ? screenOn : screenOff;
  const standZ = facing * 0.08;
  [-0.27, 0.27].forEach(ox => {
    const bezel = new THREE.Mesh(monitorGeo, bezelMat);
    bezel.position.set(ox, 0.92, 0);
    bezel.castShadow = true;
    g.add(bezel);
    const screen = new THREE.Mesh(screenGeo, mat);
    screen.position.set(ox, 0.92, 0.013);
    g.add(screen);
    const neck = new THREE.Mesh(neckGeo, standMat);
    neck.position.set(ox, 0.77, standZ);
    g.add(neck);
    const base = new THREE.Mesh(baseGeo, standMat);
    base.position.set(ox, 0.755, standZ);
    g.add(base);
  });
  return g;
}

export function createChair() {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(seatGeo, chairMat);
  seat.position.y = 0.46;
  seat.castShadow = true;
  g.add(seat);
  const back = new THREE.Mesh(backGeo, chairMat);
  back.position.set(0, 0.72, -0.22);
  back.castShadow = true;
  g.add(back);
  const pole = new THREE.Mesh(poleGeo, metalMat);
  pole.position.y = 0.25;
  g.add(pole);
  const wb = new THREE.Mesh(wheelBase, metalMat);
  wb.position.y = 0.04;
  g.add(wb);
  return g;
}

export function createKeyboardMouse(facing = 1) {
  const g = new THREE.Group();
  const kbMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6 });
  const mouseMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5 });

  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.012, 0.10), kbMat);
  kb.position.set(-0.05, 0.762, -facing * 0.15);
  kb.castShadow = true;
  g.add(kb);

  const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.09), mouseMat);
  mouse.position.set(0.25, 0.762, -facing * 0.15);
  mouse.castShadow = true;
  g.add(mouse);

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.005, 0.20),
    new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.9 })
  );
  pad.position.set(0.25, 0.753, -facing * 0.15);
  g.add(pad);

  return g;
}

export function createDeskSetup(facing = 1, monitorOn = false) {
  const g = new THREE.Group();
  g.add(createDesk());
  const mon = createMonitors(monitorOn, facing);
  mon.position.z = facing * 0.12;
  g.add(mon);
  const km = createKeyboardMouse(facing);
  g.add(km);
  const chair = createChair();
  chair.position.z = -facing * 0.65;
  if (facing < 0) chair.rotation.y = Math.PI;
  g.add(chair);
  return g;
}

export function createDeskCluster(cx, cz) {
  const g = new THREE.Group();
  [-0.85, 0.85].forEach(dx => {
    const d1 = createDeskSetup(1);
    d1.position.set(cx + dx, 0, cz - 1.0);
    g.add(d1);
    const d2 = createDeskSetup(-1);
    d2.position.set(cx + dx, 0, cz + 1.0);
    g.add(d2);
  });
  const div = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.40, 0.03),
    dividerMat
  );
  div.position.set(cx, 0.955, cz);
  div.castShadow = true;
  g.add(div);

  [-0.9, 0, 0.9].forEach(dx => {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.755, 0.03),
      metalMat
    );
    leg.position.set(cx + dx, 0.755 / 2, cz);
    g.add(leg);
  });
  return g;
}

export function createPlant(height = 1.8) {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.8 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.45, 8), potMat);
  pot.position.y = 0.225;
  pot.castShadow = true;
  g.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2a7a2a, roughness: 0.7 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, height - 0.5, 6), new THREE.MeshStandardMaterial({ color: 0x5a3a1a }));
  trunk.position.y = height / 2;
  g.add(trunk);

  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.2 + Math.random() * 0.15, 6, 6), leafMat);
    const angle = (i / 7) * Math.PI * 2;
    leaf.position.set(
      Math.cos(angle) * 0.25,
      height * 0.6 + Math.random() * height * 0.35,
      Math.sin(angle) * 0.25
    );
    leaf.scale.y = 0.7;
    leaf.castShadow = true;
    g.add(leaf);
  }
  return g;
}

export function createWhiteboard() {
  const g = new THREE.Group();
  const boardMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.3 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 0.03), boardMat);
  board.position.y = 1.5;
  g.add(board);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.06, 0.02), frameMat);
  frame.position.set(0, 1.5, -0.01);
  g.add(frame);
  [-0.5, 0.5].forEach(x => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.0, 0.03), frameMat);
    leg.position.set(x, 1.0, -0.02);
    g.add(leg);
  });
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 0.06), frameMat);
  tray.position.set(0, 0.98, 0.04);
  g.add(tray);
  return g;
}

export function createPillar(height = 3.2) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.5 });
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, height, 12), mat);
  pillar.position.y = height / 2;
  pillar.castShadow = true;
  pillar.receiveShadow = true;
  return pillar;
}

export function createCeilingLight(width = 1.2, depth = 0.3) {
  const g = new THREE.Group();
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.04, depth),
    new THREE.MeshStandardMaterial({ color: 0xcccccc })
  );
  g.add(housing);
  const diffuser = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.04, 0.01, depth - 0.04),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.3 })
  );
  diffuser.position.y = -0.02;
  g.add(diffuser);
  return g;
}

export function createCeilingDuct(length = 10) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.4, roughness: 0.5 });
  return new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, length), mat);
}
