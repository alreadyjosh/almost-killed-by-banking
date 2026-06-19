import * as THREE from 'three';

export class Player {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.speed = 5;
    this.cameraRotSpeed = 2.5;
    this.cameraDistance = 6;
    this.cameraHeight = 2.8;
    this.cameraOrbit = Math.PI;
    this.position = new THREE.Vector3(0, 0, 10);
    this.targetRotation = 0;
    this.mesh = this.createModel();
    this.mesh.position.copy(this.position);
    scene.add(this.mesh);

    this.keys = {};
    this.isDragging = false;
    this.enabled = true;

    this.sitting = false;
    this.sittingAt = null;
    this.colliders = [];

    this.bindInput();
    this.updateCamera(0, true);
  }

  createModel() {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xddb899 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x3366aa });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2a2a3a });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x222222 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.25), shirtMat);
    body.position.y = 1.05;
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), skinMat);
    head.position.y = 1.5;
    head.castShadow = true;
    g.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.3), hairMat);
    hair.position.y = 1.68;
    g.add(hair);

    this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.12), shirtMat);
    this.leftArm.position.set(-0.26, 1.0, 0);
    this.leftArm.castShadow = true;
    g.add(this.leftArm);

    this.rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.12), shirtMat);
    this.rightArm.position.set(0.26, 1.0, 0);
    this.rightArm.castShadow = true;
    g.add(this.rightArm);

    this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.75, 0.14), pantsMat);
    this.leftLeg.position.set(-0.1, 0.4, 0);
    this.leftLeg.castShadow = true;
    g.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.75, 0.14), pantsMat);
    this.rightLeg.position.set(0.1, 0.4, 0);
    this.rightLeg.castShadow = true;
    g.add(this.rightLeg);

    this.leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.2), shoeMat);
    this.leftShoe.position.set(0, -0.37, 0.03);
    this.leftLeg.add(this.leftShoe);

    this.rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.2), shoeMat);
    this.rightShoe.position.set(0, -0.37, 0.03);
    this.rightLeg.add(this.rightShoe);

    [-1, 1].forEach(side => {
      const eye = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.05, 0.02),
        new THREE.MeshBasicMaterial({ color: 0x222222 })
      );
      eye.position.set(side * 0.07, 1.52, 0.14);
      g.add(eye);
    });

    return g;
  }

  setColliders(colliders) {
    this.colliders = colliders;
  }

  checkCollision(x, z) {
    const playerRadius = 0.3;
    for (const c of this.colliders) {
      const dx = x - c.x;
      const dz = z - c.z;
      if (c.type === 'box') {
        const hw = c.w / 2 + playerRadius;
        const hd = c.d / 2 + playerRadius;
        if (Math.abs(dx) < hw && Math.abs(dz) < hd) return true;
      } else if (c.type === 'circle') {
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < c.r + playerRadius) return true;
      }
    }
    return false;
  }

  sitDown(deskPos, facing) {
    this.sitting = true;
    this.enabled = false;
    this.sittingAt = { pos: deskPos.clone(), facing };

    this.position.copy(deskPos);
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = facing;

    this.leftLeg.rotation.x = -Math.PI / 2;
    this.rightLeg.rotation.x = -Math.PI / 2;
    this.leftLeg.position.y = 0.55;
    this.rightLeg.position.y = 0.55;
    this.leftLeg.position.z = 0.2;
    this.rightLeg.position.z = 0.2;
    this.leftArm.rotation.x = -0.5;
    this.rightArm.rotation.x = -0.5;
    this.leftArm.position.z = 0.1;
    this.rightArm.position.z = 0.1;

    const lookDir = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), facing);
    this.sittingLookDir = lookDir.clone();
    this.sittingOrbit = 0;
    this.camera.position.set(
      this.position.x,
      1.15,
      this.position.z
    );
    this.camera.lookAt(
      this.position.x + lookDir.x * 0.8,
      0.82,
      this.position.z + lookDir.z * 0.8
    );
    this.mesh.visible = false;
  }

  standUp() {
    if (this.sittingAt) {
      const facing = this.sittingAt.facing;
      const backDir = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), facing);
      this.position.x += backDir.x * 1.2;
      this.position.z += backDir.z * 1.2;
    }

    this.sitting = false;
    this.sittingAt = null;
    this.mesh.visible = true;

    this.leftLeg.rotation.x = 0;
    this.rightLeg.rotation.x = 0;
    this.leftLeg.position.set(-0.1, 0.4, 0);
    this.rightLeg.position.set(0.1, 0.4, 0);
    this.leftArm.rotation.x = 0;
    this.rightArm.rotation.x = 0;
    this.leftArm.position.z = 0;
    this.rightArm.position.z = 0;

    this.enabled = true;
    this.updateCamera(0, true);
  }

  bindInput() {
    window.addEventListener('keydown', e => { this.keys[e.code] = true; });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; });

    const canvas = document.getElementById('game-canvas');
    canvas.addEventListener('mousedown', e => {
      if (e.button === 0 || e.button === 2) this.isDragging = true;
    });
    window.addEventListener('mouseup', () => { this.isDragging = false; });
    window.addEventListener('mousemove', e => {
      if (this.isDragging) {
        if (this.sitting) {
          this.sittingOrbit -= e.movementX * 0.002;
          this.sittingOrbit = Math.max(-0.4, Math.min(0.4, this.sittingOrbit));
        } else if (this.enabled) {
          this.cameraOrbit -= e.movementX * 0.004;
        }
      }
    });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('wheel', e => {
      this.cameraDistance = Math.max(3, Math.min(14, this.cameraDistance + e.deltaY * 0.005));
    });
  }

  update(delta) {
    if (this.sitting) {
      this.updateSittingCamera();
      return;
    }
    if (!this.enabled) return;

    if (this.keys['ArrowLeft']) this.cameraOrbit += this.cameraRotSpeed * delta;
    if (this.keys['ArrowRight']) this.cameraOrbit -= this.cameraRotSpeed * delta;

    const moveDir = new THREE.Vector3();
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveDir.z -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveDir.z += 1;
    if (this.keys['KeyA']) moveDir.x -= 1;
    if (this.keys['KeyD']) moveDir.x += 1;

    let isMoving = false;
    if (moveDir.lengthSq() > 0) {
      moveDir.normalize();
      const sin = Math.sin(this.cameraOrbit);
      const cos = Math.cos(this.cameraOrbit);
      const wx = moveDir.x * cos + moveDir.z * sin;
      const wz = -moveDir.x * sin + moveDir.z * cos;

      const newX = this.position.x + wx * this.speed * delta;
      const newZ = this.position.z + wz * this.speed * delta;

      if (newX > -13.5 && newX < 13.5 && !this.checkCollision(newX, this.position.z)) {
        this.position.x = newX;
      }
      if (newZ > 0 && newZ < 30.5 && !this.checkCollision(this.position.x, newZ)) {
        this.position.z = newZ;
      }

      this.targetRotation = Math.atan2(wx, wz);
      isMoving = true;
    }

    const angleDiff = ((this.targetRotation - this.mesh.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    this.mesh.rotation.y += angleDiff * Math.min(1, 10 * delta);
    this.mesh.position.copy(this.position);

    if (isMoving) {
      const t = performance.now() * 0.008;
      const swing = Math.sin(t) * 0.4;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.5;
      this.rightArm.rotation.x = swing * 0.5;
    } else {
      this.leftLeg.rotation.x *= 0.9;
      this.rightLeg.rotation.x *= 0.9;
      this.leftArm.rotation.x *= 0.9;
      this.rightArm.rotation.x *= 0.9;
    }

    this.updateCamera(delta);
  }

  updateSittingCamera() {
    if (!this.sittingLookDir) return;
    const angle = this.sittingAt.facing + this.sittingOrbit;
    const lookDir = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    this.camera.position.set(this.position.x, 1.15, this.position.z);
    this.camera.lookAt(
      this.position.x + lookDir.x * 0.8,
      0.82,
      this.position.z + lookDir.z * 0.8
    );
  }

  updateCamera(delta, instant = false) {
    if (this.sitting) return;

    const targetX = this.position.x + Math.sin(this.cameraOrbit) * this.cameraDistance;
    const targetZ = this.position.z + Math.cos(this.cameraOrbit) * this.cameraDistance;
    const targetY = this.position.y + this.cameraHeight;

    if (instant) {
      this.camera.position.set(targetX, targetY, targetZ);
    } else {
      this.camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), Math.min(1, 5 * delta));
    }
    this.camera.lookAt(this.position.x, 1.2, this.position.z);
  }
}
