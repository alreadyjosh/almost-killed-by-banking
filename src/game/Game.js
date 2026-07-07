import * as THREE from 'three';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { Office } from '../world/Office.js';
import { Player } from '../characters/Player.js';
import { NPCManager } from '../characters/NPCManager.js';
import { UIManager } from '../ui/UIManager.js';
import { ComputerUI } from '../ui/ComputerUI.js';
import { GameState } from './State.js';
import { ChatStore } from './ChatStore.js';
import { QuestSystem } from './QuestSystem.js';
import { DEPARTMENTS } from '../data/departments.js';
import { CHARACTERS, GENERIC_LINES } from '../data/characters.js';
import { resetServices } from '../ui/apps/services.js';
import { resetEdgeState } from '../ui/apps/EdgeApp.js';
import { resetRdpState } from '../ui/apps/RdpApp.js';

export class Game {
  constructor() {
    this.state = new GameState();
    this.chatStore = new ChatStore();
    this.ui = new UIManager();
    this.computerUI = new ComputerUI(this.chatStore);
    this.clock = new THREE.Clock();

    this.initRenderer();
    this.initScene();

    this.office = new Office(this.scene);
    this.npcManager = new NPCManager(this.scene);
    this.player = null;
    this.questSystem = null;

    this.bindEvents();
    this.animate();

    this.ui.showTitle();
  }

  initRenderer() {
    const canvas = document.getElementById('game-canvas');
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
    this.labelRenderer.domElement.style.position = 'absolute';
    this.labelRenderer.domElement.style.top = '0';
    this.labelRenderer.domElement.style.left = '0';
    this.labelRenderer.domElement.style.pointerEvents = 'none';
    document.getElementById('game-container').appendChild(this.labelRenderer.domElement);

    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
    this.camera.position.set(0, 8, -8);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a2e);
    this.scene.fog = new THREE.Fog(0x1a1a2e, 30, 60);
  }

  bindEvents() {
    document.getElementById('start-btn').addEventListener('click', () => {
      this.ui.hideTitle();
      this.ui.showNameInput();
    });

    document.getElementById('confirm-name-btn').addEventListener('click', () => this.confirmName());
    this.ui.els.nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.confirmName();
    });

    document.getElementById('restart-btn').addEventListener('click', () => {
      this.state.reset();
      this.chatStore.reset();
      this.computerUI.teamsPanel.reset();
      this.computerUI.reset();
      resetServices();
      resetEdgeState();
      resetRdpState();
      this.ui.hideObjective();
      this.ui.hideControlsHint();
      this.ui.hideInteractionPrompt();
      this.ui.els.gameOver.style.display = 'none';
      this.ui.showTitle();
    });

    window.addEventListener('keydown', (e) => {
      // Don't hijack keys while typing in inputs (Teams chat, name input, etc.)
      const t = e.target;
      const isTyping = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (isTyping) return;

      if (e.code === 'Space') {
        e.preventDefault();
        this.ui.handleAdvance();
      }

      if (e.code === 'KeyE' && this.state.phase === 'playing') {
        this.tryInteract();
      }

      if (e.code === 'KeyF' && this.state.phase === 'playing') {
        this.toggleSit();
      }
    });

    document.getElementById('ui-overlay').addEventListener('click', (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
      if (e.target.closest('#computer-screen')) return;
      this.ui.handleAdvance();
    });

    document.getElementById('game-canvas').addEventListener('click', () => {
      this.ui.handleAdvance();
    });
  }

  confirmName() {
    const name = this.ui.els.nameInput.value.trim();
    if (!name) return;
    this.state.playerName = name;
    this.ui.hideNameInput();
    this.startGame();
  }

  startGame() {
    this.state.phase = 'playing';
    this.state.score = 50;

    this.player = new Player(this.scene, this.camera);
    this.questSystem = new QuestSystem(this.state, this.ui, this.npcManager, this.player, this.computerUI, this.chatStore);

    this.loadDepartment(0);
  }

  loadDepartment(idx) {
    if (idx >= DEPARTMENTS.length) return;

    const dept = DEPARTMENTS[idx];
    this.state.currentDept = idx;
    this.ui.hideObjective();
    this.office.build(dept);

    if (dept.team && dept.team.length > 0) {
      this.npcManager.spawnForDepartment(dept);
    } else {
      this.npcManager.clear();
    }

    if (this.player) {
      this.player.position.set(0, 0, 10);
      this.player.mesh.position.copy(this.player.position);
      this.player.cameraOrbit = Math.PI;
      this.player.sitting = false;
      this.player.sittingAt = null;
      this.player.enabled = true;
      this.player.mesh.visible = true;
      this.player.setColliders([
        ...this.office.getColliders(),
        ...this.npcManager.getColliders(),
      ]);
      this.player.updateCamera(0, true);
    }

    this.computerUI.reset();

    this.ui.showHUD();
    this.ui.updateHUD(this.state);

    this.questSystem.loadDepartment(idx, () => {
      const nextIdx = idx + 1;
      if (nextIdx < DEPARTMENTS.length) {
        this.loadDepartment(nextIdx);
      }
    });
  }

  tryInteract() {
    if (!this.player || !this.player.enabled) return;
    if (this.player.sitting) return;

    const nearest = this.npcManager.getNearestInteractable(this.player.position, 3);
    if (!nearest) return;

    if (this.questSystem.waitingForNPC === nearest.charId) {
      this.questSystem.triggerNPCInteraction(nearest.charId);
      return;
    }

    this.player.enabled = false;
    const line = nearest.getRandomLine();
    this.ui.showDialog(nearest.charId, [line], () => {
      this.player.enabled = true;
    });
  }

  toggleSit() {
    if (!this.player) return;

    if (this.player.sitting) {
      this.player.standUp();
      this.computerUI.hide();
      this.ui.hideInteractionPrompt();
      if (this.questSystem) this.questSystem.playerStoodUp();
      return;
    }

    if (!this.player.enabled) return;

    const freeDesks = this.office.getFreeDesks();
    let nearest = null;
    let nearestDist = 2.5;

    for (const desk of freeDesks) {
      const dx = this.player.position.x - desk.x;
      const dz = this.player.position.z - desk.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = desk;
      }
    }

    if (nearest) {
      this.player.sitDown(new THREE.Vector3(nearest.x, 0, nearest.z), nearest.facing);
      const dept = DEPARTMENTS[this.state.currentDept];
      this.computerUI.show(dept.name, dept.apps, dept.team, dept.id, this.state.playerName);
      if (this.questSystem) this.questSystem.playerSatDown();
    }
  }

  getNearestFreeDesk() {
    if (!this.player) return null;
    const freeDesks = this.office.getFreeDesks();
    let nearest = null;
    let nearestDist = 2.5;
    for (const desk of freeDesks) {
      const dx = this.player.position.x - desk.x;
      const dz = this.player.position.z - desk.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < nearestDist) { nearestDist = dist; nearest = desk; }
    }
    return nearest;
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const delta = Math.min(this.clock.getDelta(), 0.05);

    if (this.state.phase === 'playing' && this.player) {
      this.player.update(delta);
      this.npcManager.update(delta);

      if (this.player.sitting) {
        if (!this.computerUI.isVisible) {
          this.ui.showInteractionPrompt('F) Aufstehen');
        } else {
          this.ui.hideInteractionPrompt();
        }
      } else if (this.player.enabled) {
        const nearest = this.npcManager.getNearestInteractable(this.player.position, 3);
        const freeDesk = this.getNearestFreeDesk();

        if (nearest && this.questSystem.waitingForNPC === nearest.charId) {
          this.ui.showInteractionPrompt(`E) Mit ${nearest.data?.name || 'NPC'} reden`);
        } else if (this.questSystem && this.questSystem.waitingForDesk && freeDesk) {
          this.ui.showInteractionPrompt('F) Hinsetzen und arbeiten');
        } else if (freeDesk) {
          this.ui.showInteractionPrompt('F) Hinsetzen');
        } else if (nearest) {
          this.ui.showInteractionPrompt(`E) Mit ${nearest.data?.name || 'NPC'} reden`);
        } else {
          this.ui.hideInteractionPrompt();
        }
      }
    }

    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  }
}
