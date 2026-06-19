import * as THREE from 'three';
import { DESK_CLUSTERS, SEAT_OFFSETS } from '../data/departments.js';
import {
  createDeskCluster, createPlant, createPillar,
  createWhiteboard, createCeilingLight, createCeilingDuct
} from './Furniture.js';

export class Office {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.lights = [];
    this.colliders = [];
    this.freeDesks = [];
    scene.add(this.group);
  }

  clear() {
    this.lights.forEach(l => this.scene.remove(l));
    this.lights = [];
    this.colliders = [];
    this.freeDesks = [];
    this.scene.remove(this.group);
    this.group = new THREE.Group();
    this.scene.add(this.group);
  }

  build(department) {
    this.clear();
    const accent = new THREE.Color(department.color);
    this.buildFloors();
    this.buildWalls();
    this.buildGlassPartitions();
    this.buildCeiling();
    this.buildPillars();
    this.buildDesks(department);
    this.buildPlants();
    this.buildWhiteboards();
    this.buildWindows();
    this.buildDeptSign(department, accent);
    this.buildLighting();
  }

  getColliders() {
    return this.colliders;
  }

  getFreeDesks() {
    return this.freeDesks;
  }

  buildFloors() {
    const corridorMat = new THREE.MeshStandardMaterial({ color: 0x6a6a6a, roughness: 0.85 });
    const officeMat = new THREE.MeshStandardMaterial({ color: 0x1e3264, roughness: 0.9 });

    const corridor = new THREE.Mesh(new THREE.PlaneGeometry(4, 32), corridorMat);
    corridor.rotation.x = -Math.PI / 2;
    corridor.position.set(0, 0, 15);
    corridor.receiveShadow = true;
    this.group.add(corridor);

    [-8, 8].forEach(x => {
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 32), officeMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(x, 0, 15);
      floor.receiveShadow = true;
      this.group.add(floor);
    });
  }

  buildWalls() {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.6 });

    const back = new THREE.Mesh(new THREE.BoxGeometry(28, 3.2, 0.12), wallMat);
    back.position.set(0, 1.6, 31);
    back.receiveShadow = true;
    this.group.add(back);

    const front = new THREE.Mesh(new THREE.BoxGeometry(28, 3.2, 0.12), wallMat);
    front.position.set(0, 1.6, -1);
    front.receiveShadow = true;
    this.group.add(front);

    [-14, 14].forEach(x => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.2, 32), wallMat);
      side.position.set(x, 1.6, 15);
      this.group.add(side);
    });
  }

  buildGlassPartitions() {
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.12,
      roughness: 0.05,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.3 });

    const gapCenters = [0.5, 7, 15, 23, 29];
    const gapWidth = 2;

    [-2, 2].forEach(x => {
      const segments = this.computeGlassSegments(-1, 31, gapCenters, gapWidth);

      segments.forEach(seg => {
        const len = seg.end - seg.start;
        const center = (seg.start + seg.end) / 2;

        const glass = new THREE.Mesh(new THREE.PlaneGeometry(len, 3.2), glassMat);
        glass.rotation.y = Math.PI / 2;
        glass.position.set(x, 1.6, center);
        this.group.add(glass);

        this.colliders.push({ type: 'box', x, z: center, w: 0.15, d: len });

        const bottomF = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, len), frameMat);
        bottomF.position.set(x, 0.01, center);
        this.group.add(bottomF);

        const topF = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, len), frameMat);
        topF.position.set(x, 3.19, center);
        this.group.add(topF);
      });

      for (let z = -1; z <= 31; z += 4) {
        const inGap = gapCenters.some(gc => Math.abs(z - gc) < gapWidth / 2);
        if (inGap) continue;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.02, 3.2, 0.02), frameMat);
        frame.position.set(x, 1.6, z);
        this.group.add(frame);
      }

      gapCenters.forEach(gc => {
        [-1, 1].forEach(side => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 3.2, 0.04), frameMat);
          post.position.set(x, 1.6, gc + side * gapWidth / 2);
          this.group.add(post);
        });
      });
    });

    this.buildFrostedPanel(-2, 11);
    this.buildFrostedPanel(2, 19);
  }

  computeGlassSegments(start, end, gaps, gapWidth) {
    const segments = [];
    let cursor = start;
    for (const gc of gaps) {
      const gapStart = gc - gapWidth / 2;
      const gapEnd = gc + gapWidth / 2;
      if (gapStart > cursor) segments.push({ start: cursor, end: gapStart });
      cursor = gapEnd;
    }
    if (cursor < end) segments.push({ start: cursor, end });
    return segments;
  }

  buildFrostedPanel(x, z) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    const words = ['Vertrauen', 'Offenheit', 'Erfolgsorientiert', 'Beweglich sein', 'Vorbild', 'Wertschätzend', 'Veränderungsbereitschaft'];
    words.forEach((w, i) => {
      ctx.font = `${16 + Math.random() * 14}px Arial`;
      ctx.fillText(w, 10 + (i * 65) % 400, 30 + (i * 38) % 230);
    });

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.5), mat);
    panel.rotation.y = Math.PI / 2;
    panel.position.set(x + (x > 0 ? -0.01 : 0.01), 1.25, z);
    this.group.add(panel);
  }

  buildCeiling() {
    const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.7, side: THREE.DoubleSide });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(28, 32), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 3.2, 15);
    this.group.add(ceiling);

    [-4, 0, 4].forEach(x => {
      const duct = createCeilingDuct(32);
      duct.position.set(x, 3.05, 15);
      this.group.add(duct);
    });

    for (let z = 2; z <= 28; z += 5) {
      [-7, -3, 3, 7].forEach(x => {
        const light = createCeilingLight();
        light.position.set(x, 3.17, z);
        this.group.add(light);
      });
    }
  }

  buildPillars() {
  }

  buildDesks(department) {
    const occupiedSeats = new Set();
    if (department.team) {
      department.team.forEach((_, i) => {
        const cluster = Math.floor(i / 4);
        const seat = i % 4;
        occupiedSeats.add(`${cluster}_${seat}`);
      });
    }

    DESK_CLUSTERS.forEach((c, ci) => {
      this.group.add(createDeskCluster(c.x, c.z));

      this.colliders.push({ type: 'box', x: c.x, z: c.z, w: 3.2, d: 3.0 });

      SEAT_OFFSETS.forEach((s, si) => {
        const key = `${ci}_${si}`;
        if (!occupiedSeats.has(key)) {
          this.freeDesks.push({
            x: c.x + s.dx,
            z: c.z + s.dz,
            facing: s.rotY,
            cluster: ci,
            seat: si,
          });
        }
      });
    });
  }

  buildPlants() {
    const positions = [
      [-1.5, 1],   [1.5, 1],
      [-1.5, 10],  [1.5, 10],
      [-1.5, 20],  [1.5, 20],
      [-13, 5],    [13, 5],
      [-13, 25],   [13, 25],
    ];
    positions.forEach(([x, z]) => {
      const p = createPlant(1.4 + Math.random() * 0.6);
      p.position.set(x, 0, z);
      this.group.add(p);
      this.colliders.push({ type: 'circle', x, z, r: 0.3 });
    });
  }

  buildWhiteboards() {
    const wb1 = createWhiteboard();
    wb1.position.set(-13.5, 0, 10);
    wb1.rotation.y = Math.PI / 2;
    this.group.add(wb1);

    const wb2 = createWhiteboard();
    wb2.position.set(13.5, 0, 18);
    wb2.rotation.y = -Math.PI / 2;
    this.group.add(wb2);
  }

  buildWindows() {
    const windowMat = new THREE.MeshPhysicalMaterial({
      color: 0x88bbdd,
      transparent: true,
      opacity: 0.2,
      roughness: 0.05,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x555555 });

    [-14, 14].forEach(x => {
      for (let z = 1; z <= 29; z += 4) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.5), windowMat);
        win.rotation.y = Math.PI / 2;
        win.position.set(x + (x > 0 ? -0.05 : 0.05), 1.5, z);
        this.group.add(win);

        const topF = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 3.5), frameMat);
        topF.position.set(x, 2.76, z);
        this.group.add(topF);
        const bottomF = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 3.5), frameMat);
        bottomF.position.set(x, 0.26, z);
        this.group.add(bottomF);
      }
    });

    const curtainMat = new THREE.MeshStandardMaterial({
      color: 0x888888, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.6
    });
    [-13.8, 13.8].forEach(x => {
      for (let z = -0.5; z <= 30; z += 8) {
        const curtain = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.0), curtainMat);
        curtain.rotation.y = Math.PI / 2;
        curtain.position.set(x, 1.5, z);
        this.group.add(curtain);
      }
    });
  }

  buildDeptSign(dept, accent) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = dept.color;
    ctx.font = 'bold 28px monospace';
    ctx.fillText(dept.id === 'DIIA2' ? 'DIIA' : dept.id, 12, 28);
    ctx.fillStyle = '#aaa';
    ctx.font = '16px monospace';
    ctx.fillText(dept.name, 12, 52);

    const tex = new THREE.CanvasTexture(canvas);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 0.5),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    sign.position.set(0, 2.8, -0.9);
    this.group.add(sign);

    const logoCanvas = document.createElement('canvas');
    logoCanvas.width = 128;
    logoCanvas.height = 128;
    const lctx = logoCanvas.getContext('2d');
    lctx.fillStyle = dept.color;
    lctx.globalAlpha = 0.15;
    lctx.font = 'bold 60px sans-serif';
    lctx.textAlign = 'center';
    lctx.fillText('AKB', 64, 80);
    const logoTex = new THREE.CanvasTexture(logoCanvas);
    const logo = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 2.5),
      new THREE.MeshBasicMaterial({ map: logoTex, transparent: true })
    );
    logo.position.set(12, 2, 30.9);
    logo.rotation.y = Math.PI;
    this.group.add(logo);
  }

  buildLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambient);
    this.lights.push(ambient);

    const hemi = new THREE.HemisphereLight(0xddeeff, 0x3a3a4a, 0.3);
    this.scene.add(hemi);
    this.lights.push(hemi);

    const dir = new THREE.DirectionalLight(0xffffff, 0.6);
    dir.position.set(5, 10, 10);
    dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);
    dir.shadow.camera.near = 0.5;
    dir.shadow.camera.far = 50;
    dir.shadow.camera.left = -20;
    dir.shadow.camera.right = 20;
    dir.shadow.camera.top = 20;
    dir.shadow.camera.bottom = -20;
    dir.shadow.bias = -0.001;
    this.scene.add(dir);
    this.lights.push(dir);

    for (let z = 4; z <= 26; z += 8) {
      [-6, 0, 6].forEach(x => {
        const pl = new THREE.PointLight(0xffeedd, 0.3, 12);
        pl.position.set(x, 3.0, z);
        this.scene.add(pl);
        this.lights.push(pl);
      });
    }
  }
}
