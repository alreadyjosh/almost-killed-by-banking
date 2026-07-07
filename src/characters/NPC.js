import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { CHARACTERS, GENERIC_LINES } from '../data/characters.js';

export class NPC {
  constructor(charId, options = {}) {
    this.charId = charId;
    this.data = CHARACTERS[charId];
    this.isKeyPerson = this.data?.keyPerson || false;
    this.sitting = options.sitting || false;
    this.seatRotY = options.rotY || 0;

    this.mesh = this.createModel();
    this.mesh.userData.npc = this;

    if (options.x !== undefined) {
      this.mesh.position.set(options.x, 0, options.z || 0);
      this.mesh.rotation.y = this.seatRotY;
    }

    if (this.isKeyPerson) this.addNameTag();

    this.questMarker = null;
    this.patrolPath = options.patrol || null;
    this.patrolIndex = 0;
    this.patrolWait = 0;
    this.walkSpeed = 1.2 + Math.random() * 0.4;

    this.leftLeg = null;
    this.rightLeg = null;
    this.leftArm = null;
    this.rightArm = null;
  }

  createModel() {
    const g = new THREE.Group();
    if (!this.data) return g;

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xddb899 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(this.data.shirt) });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2a2a3a });
    const hairMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(this.data.hair) });

    if (this.sitting) {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.45, 0.22), shirtMat);
      body.position.y = 0.92;
      body.castShadow = true;
      g.add(body);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), skinMat);
      head.position.y = 1.38;
      head.castShadow = true;
      g.add(head);

      const hair = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.1, 0.27), hairMat);
      hair.position.y = 1.55;
      g.add(hair);

      [-1, 1].forEach(side => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.1), shirtMat);
        arm.position.set(side * 0.24, 0.85, 0.1);
        arm.rotation.x = -0.5;
        g.add(arm);
      });

      [-1, 1].forEach(side => {
        const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.4), pantsMat);
        thigh.position.set(side * 0.1, 0.55, 0.15);
        g.add(thigh);
        const shin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.35, 0.12), pantsMat);
        shin.position.set(side * 0.1, 0.3, 0.35);
        g.add(shin);
      });

      [-1, 1].forEach(side => {
        const eye = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.04, 0.02),
          new THREE.MeshBasicMaterial({ color: 0x222222 })
        );
        eye.position.set(side * 0.06, 1.4, 0.13);
        g.add(eye);
      });
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.22), shirtMat);
      body.position.y = 1.04;
      body.castShadow = true;
      g.add(body);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), skinMat);
      head.position.y = 1.48;
      head.castShadow = true;
      g.add(head);

      const hair = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.1, 0.27), hairMat);
      hair.position.y = 1.65;
      g.add(hair);

      [-1, 1].forEach((side, i) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.1), shirtMat);
        arm.position.set(side * 0.24, 1.0, 0);
        arm.castShadow = true;
        g.add(arm);
        if (i === 0) this.leftArm = arm; else this.rightArm = arm;
      });

      [-1, 1].forEach((side, i) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.48, 0.13), pantsMat);
        leg.position.set(side * 0.1, 0.44, 0);
        leg.castShadow = true;
        g.add(leg);
        if (i === 0) this.leftLeg = leg; else this.rightLeg = leg;
      });

      [-1, 1].forEach(side => {
        const shoe = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.05, 0.18),
          new THREE.MeshStandardMaterial({ color: 0x222222 })
        );
        shoe.position.set(side * 0.1, 0.025, 0.02);
        g.add(shoe);
      });

      [-1, 1].forEach(side => {
        const eye = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.04, 0.02),
          new THREE.MeshBasicMaterial({ color: 0x222222 })
        );
        eye.position.set(side * 0.06, 1.5, 0.13);
        g.add(eye);
      });
    }
    return g;
  }

  addNameTag() {
    const div = document.createElement('div');
    div.className = 'npc-nametag';
    div.textContent = this.data.name;
    div.style.setProperty('--npc-color', this.data.color);
    this.nameTagDiv = div;
    const label = new CSS2DObject(div);
    label.position.set(0, this.sitting ? 1.8 : 2.0, 0);
    this.mesh.add(label);
  }

  showQuestMarker() {
    if (this.questMarker) return;
    const div = document.createElement('div');
    div.className = 'quest-marker';
    div.textContent = '!';
    this.questMarker = new CSS2DObject(div);
    this.questMarker.position.set(0, this.sitting ? 2.1 : 2.3, 0);
    this.mesh.add(this.questMarker);
    if (this.nameTagDiv) this.nameTagDiv.classList.add('has-quest');
  }

  hideQuestMarker() {
    if (!this.questMarker) return;
    this.mesh.remove(this.questMarker);
    this.questMarker.element.remove();
    this.questMarker = null;
    if (this.nameTagDiv) this.nameTagDiv.classList.remove('has-quest');
  }

  dispose() {
    this.hideQuestMarker();
    this.mesh.traverse(obj => {
      if (obj.element && obj.element.remove) obj.element.remove();
    });
    if (this.nameTagDiv) {
      this.nameTagDiv.remove();
      this.nameTagDiv = null;
    }
  }

  getRandomLine() {
    return GENERIC_LINES[Math.floor(Math.random() * GENERIC_LINES.length)];
  }

  update(delta) {
    if (this.sitting || !this.patrolPath || this.patrolPath.length < 2) return;

    if (this.patrolWait > 0) {
      this.patrolWait -= delta;
      if (this.leftLeg) { this.leftLeg.rotation.x *= 0.9; this.rightLeg.rotation.x *= 0.9; }
      return;
    }

    const target = this.patrolPath[this.patrolIndex];
    const dx = target.x - this.mesh.position.x;
    const dz = target.z - this.mesh.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist < 0.3) {
      this.patrolIndex = (this.patrolIndex + 1) % this.patrolPath.length;
      this.patrolWait = 2 + Math.random() * 4;
      return;
    }

    const speed = this.walkSpeed * delta;
    this.mesh.position.x += (dx / dist) * speed;
    this.mesh.position.z += (dz / dist) * speed;

    const targetAngle = Math.atan2(dx, dz);
    const angleDiff = ((targetAngle - this.mesh.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    this.mesh.rotation.y += angleDiff * Math.min(1, 5 * delta);

    if (this.leftLeg) {
      const t = performance.now() * 0.006;
      const swing = Math.sin(t) * 0.35;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      if (this.leftArm) { this.leftArm.rotation.x = -swing * 0.5; this.rightArm.rotation.x = swing * 0.5; }
    }
  }
}
