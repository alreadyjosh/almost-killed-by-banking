import * as THREE from 'three';
import { NPC } from './NPC.js';
import { DESK_CLUSTERS, SEAT_OFFSETS } from '../data/departments.js';

export class NPCManager {
  constructor(scene) {
    this.scene = scene;
    this.npcs = [];
  }

  clear() {
    this.npcs.forEach(npc => {
      if (npc.dispose) npc.dispose();
      this.scene.remove(npc.mesh);
    });
    this.npcs = [];
  }

  spawnForDepartment(dept) {
    this.clear();
    if (!dept.team || dept.team.length === 0) return;

    const seatAssignments = this.assignSeats(dept.team);

    seatAssignments.forEach(({ charId, cluster, seat }) => {
      const c = DESK_CLUSTERS[cluster];
      const s = SEAT_OFFSETS[seat];
      const npc = new NPC(charId, {
        sitting: true,
        x: c.x + s.dx,
        z: c.z + s.dz,
        rotY: s.rotY,
      });
      this.scene.add(npc.mesh);
      this.npcs.push(npc);
    });

    this.spawnWalkers(dept);
    this.spawnGenericNPCs();
  }

  assignSeats(team) {
    const assignments = [];
    let cluster = 0;
    let seat = 0;
    team.forEach(charId => {
      assignments.push({ charId, cluster, seat });
      seat++;
      if (seat >= 4) { seat = 0; cluster++; }
      if (cluster >= DESK_CLUSTERS.length) cluster = 0;
    });
    return assignments;
  }

  spawnWalkers(dept) {
    if (!dept.team || dept.team.length === 0) return;

    const walkerPatrols = [
      [{ x: 0, z: 2 }, { x: 0, z: 12 }, { x: 0, z: 22 }, { x: 0, z: 28 }],
      [{ x: -1, z: 25 }, { x: -1, z: 15 }, { x: -1, z: 5 }, { x: 1, z: 5 }, { x: 1, z: 15 }],
    ];

    walkerPatrols.forEach((patrol, i) => {
      const npc = new NPC(`generic_walker_${i}`, {
        sitting: false,
        x: patrol[0].x,
        z: patrol[0].z,
        patrol,
      });
      npc.isKeyPerson = false;
      npc.data = {
        name: `Mitarbeiter`,
        color: '#888888',
        hair: ['#2a2a2a', '#5a4a3a', '#8a7a6a', '#1a1a1a'][i % 4],
        shirt: ['#557799', '#779955', '#995577', '#777777'][i % 4],
        keyPerson: false,
      };
      npc.mesh.children.forEach(child => {
        if (child.material?.color) {
          // Generic NPCs already built with placeholder data
        }
      });
      // Rebuild model with proper data
      this.scene.remove(npc.mesh);
      const rebuilt = this.createGenericWalker(patrol, i);
      this.scene.add(rebuilt.mesh);
      this.npcs.push(rebuilt);
    });
  }

  createGenericWalker(patrol, index) {
    const data = {
      hair: ['#2a2a2a', '#5a4a3a', '#8a7a6a', '#1a1a1a'][index % 4],
      shirt: ['#557799', '#779955', '#995577', '#777777'][index % 4],
      color: '#888888',
      name: 'Mitarbeiter',
      keyPerson: false,
    };
    return this.buildWalkerNPC(data, patrol, index);
  }

  buildWalkerNPC(data, patrol, index) {
    const shirtMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(data.shirt) });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xddb899 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2a2a3a });
    const hairMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(data.hair) });

    const g = new THREE.Group();

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.22), shirtMat);
    body.position.y = 1.04; body.castShadow = true; g.add(body);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), skinMat);
    head.position.y = 1.48; head.castShadow = true; g.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.1, 0.27), hairMat);
    hair.position.y = 1.65; g.add(hair);

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.1), shirtMat);
    leftArm.position.set(-0.24, 1.0, 0); g.add(leftArm);
    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.1), shirtMat);
    rightArm.position.set(0.24, 1.0, 0); g.add(rightArm);

    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.48, 0.13), pantsMat);
    leftLeg.position.set(-0.1, 0.44, 0); leftLeg.castShadow = true; g.add(leftLeg);
    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.48, 0.13), pantsMat);
    rightLeg.position.set(0.1, 0.44, 0); rightLeg.castShadow = true; g.add(rightLeg);

    g.position.set(patrol[0].x, 0, patrol[0].z);

    const npc = {
      charId: `_walker_${index}`,
      data,
      isKeyPerson: false,
      sitting: false,
      mesh: g,
      leftLeg, rightLeg, leftArm, rightArm,
      patrolPath: patrol,
      patrolIndex: 0,
      patrolWait: Math.random() * 3,
      walkSpeed: 1.0 + Math.random() * 0.5,
      questMarker: null,
      showQuestMarker() {},
      hideQuestMarker() {},
      getRandomLine() {
        const lines = ['Hey!', 'Alles klar?', 'Schöner Tag.', 'Busy busy...'];
        return lines[Math.floor(Math.random() * lines.length)];
      },
      update(delta) {
        NPC.prototype.update.call(this, delta);
      },
    };

    g.userData.npc = npc;
    return npc;
  }

  spawnGenericNPCs() {
    // Leave some desks empty for realism
  }

  getColliders() {
    return this.npcs
      .filter(npc => npc.sitting)
      .map(npc => ({
        type: 'circle',
        x: npc.mesh.position.x,
        z: npc.mesh.position.z,
        r: 0.35,
      }));
  }

  getNearestInteractable(playerPos, maxDist = 3) {
    let nearest = null;
    let nearestDist = maxDist;
    this.npcs.forEach(npc => {
      if (!npc.data || !npc.isKeyPerson) return;
      const dx = npc.mesh.position.x - playerPos.x;
      const dz = npc.mesh.position.z - playerPos.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = npc;
      }
    });
    return nearest;
  }

  getByCharId(charId) {
    return this.npcs.find(n => n.charId === charId) || null;
  }

  update(delta) {
    this.npcs.forEach(npc => {
      if (npc.update) npc.update(delta);
    });
  }
}
