import * as THREE from "three";
import type { InputManager } from "../core/InputManager";
import type { Player } from "../entities/Player";
import type { DungeonData } from "../world/DungeonGenerator";
import { DungeonCollision } from "../world/DungeonCollision";

type Mob = {
  root: THREE.Group;
  hp: number;
  maxHp: number;
  speed: number;
  attackTimer: number;
  wanderTimer: number;
  wander: THREE.Vector3;
  alive: boolean;
  hpFill: THREE.Mesh;
};
type Arrow = { mesh: THREE.Mesh; velocity: THREE.Vector3; life: number; damage: number };
type Drop = { mesh: THREE.Mesh; value: number; life: number };

export class GameplaySystem {
  private mobs: Mob[] = [];
  private arrows: Arrow[] = [];
  private drops: Drop[] = [];
  private collision: DungeonCollision;
  private fireCooldown = 0;
  private aimLine: THREE.Line;
  private aimMarker: THREE.Mesh;
  private chestUsed = false;
  private chest?: THREE.Group;
  private inventoryOpen = false;
  private messageTimer = 0;
  private messageEl = document.querySelector<HTMLElement>("#game-message");
  private objectiveEl = document.querySelector<HTMLElement>("#objective-text");
  private xpFill = document.querySelector<HTMLElement>("#xp-fill");
  private xpLabel = document.querySelector<HTMLElement>("#xp-label");
  private levelLabel = document.querySelector<HTMLElement>("#level-label");
  private goldLabel = document.querySelector<HTMLElement>("#gold-label");
  private inventoryPanel = document.querySelector<HTMLElement>("#inventory-panel");

  constructor(
    private scene: THREE.Scene,
    private input: InputManager,
    private player: Player,
    private dungeon: DungeonData,
    private hitSpecialEnemy: (position: THREE.Vector3, damage: number) => boolean = () => false
  ) {
    this.collision = new DungeonCollision(dungeon, 1);
    this.aimLine = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0xffdf83, transparent: true, opacity: 0.95 })
    );
    this.aimLine.visible = false;
    this.scene.add(this.aimLine);
    this.aimMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.16, 0.23, 24),
      new THREE.MeshBasicMaterial({ color: 0xffdf83, side: THREE.DoubleSide })
    );
    this.aimMarker.rotation.x = -Math.PI / 2;
    this.aimMarker.visible = false;
    this.scene.add(this.aimMarker);
    this.spawnMobs();
    this.createChest();
    this.updateHud();
    if (this.objectiveEl) this.objectiveEl.textContent = "Derrote os monstros, colete cristais e encontre o baú.";
  }

  private worldPosition(x: number, z: number) {
    return new THREE.Vector3(x - this.dungeon.width / 2, 0, z - this.dungeon.height / 2);
  }

  private spawnMobs() {
    const palette = [0x78bd75, 0x8d78c9, 0xb66d55];
    const rooms = this.dungeon.rooms.slice(1);
    rooms.forEach((room, index) => {
      if (index >= 7) return;
      const x = room.x + Math.floor(room.w / 2) + (Math.random() - 0.5) * Math.max(0, room.w - 3);
      const z = room.z + Math.floor(room.h / 2) + (Math.random() - 0.5) * Math.max(0, room.h - 3);
      const position = this.worldPosition(x, z);
      if (position.distanceTo(this.player.object.position) < 7) return;
      this.mobs.push(this.createMob(position, palette[index % palette.length]));
    });
  }

  private createMob(position: THREE.Vector3, color: number): Mob {
    const root = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.72 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), bodyMat);
    body.scale.set(1, 0.78, 1);
    body.position.y = 0.42;
    body.castShadow = true;
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x171a20, roughness: 0.4 });
    for (const x of [-0.17, 0.17]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
      eye.position.set(x, 0.55, 0.39);
      root.add(eye);
    }
    const barBg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.09, 0.06), new THREE.MeshBasicMaterial({ color: 0x241c20 }));
    barBg.position.y = 1.15;
    const hpFill = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.055, 0.07), new THREE.MeshBasicMaterial({ color: 0xd94e54 }));
    hpFill.position.set(0, 1.16, 0.04);
    root.add(body, barBg, hpFill);
    root.position.copy(position);
    this.scene.add(root);
    return { root, hp: 60, maxHp: 60, speed: 1.25 + Math.random() * 0.35, attackTimer: 0, wanderTimer: 0, wander: new THREE.Vector3(), alive: true, hpFill };
  }

  private createChest() {
    const room = this.dungeon.rooms[Math.floor(this.dungeon.rooms.length / 2)];
    if (!room) return;
    const p = this.worldPosition(room.x + Math.floor(room.w / 2), room.z + Math.floor(room.h / 2));
    const wood = new THREE.MeshStandardMaterial({ color: 0x75452b, roughness: 0.76 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd7a94d, metalness: 0.55, roughness: 0.35, emissive: 0x5b3509, emissiveIntensity: 0.18 });
    this.chest = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.52, 0.58), wood);
    box.position.y = 0.3; box.castShadow = true;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.2, 0.62), wood);
    lid.position.y = 0.66; lid.castShadow = true;
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.18, 0.06), gold);
    lock.position.set(0, 0.48, 0.32);
    this.chest.add(box, lid, lock);
    this.chest.position.copy(p);
    this.scene.add(this.chest);
  }

  update(dt: number) {
    this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    this.messageTimer = Math.max(0, this.messageTimer - dt);
    if (this.messageTimer === 0 && this.messageEl) this.messageEl.classList.remove("visible");

    this.updateAimPreview();
    if (this.input.state.attackReleased) {
      this.input.state.attackReleased = false;
      if (this.fireCooldown <= 0) this.fireArrow(this.input.state.aimDirection.clone());
    } else if (this.input.state.mouseDownLeft && !this.input.state.aiming && this.fireCooldown <= 0) {
      const mouseDirection = this.input.state.mouseWorld.clone().sub(this.player.object.position);
      mouseDirection.y = 0;
      if (mouseDirection.lengthSq() > 0.05) this.fireArrow(mouseDirection.normalize());
    }
    this.updateArrows(dt);
    this.updateMobs(dt);
    this.updateDrops(dt);

    if (this.input.state.interactPressed) {
      this.input.state.interactPressed = false;
      this.interact();
    }
    if (this.input.state.inventoryPressed) {
      this.input.state.inventoryPressed = false;
      this.inventoryOpen = !this.inventoryOpen;
      this.inventoryPanel?.classList.toggle("open", this.inventoryOpen);
      this.updateInventory();
    }
    this.updateHud();
  }

  private updateAimPreview() {
    const aiming = this.input.state.aiming;
    this.aimLine.visible = aiming;
    this.aimMarker.visible = aiming;
    if (!aiming) return;
    const direction = this.input.state.aimDirection.clone().setY(0).normalize();
    if (direction.lengthSq() < 0.01) return;
    const start = this.player.object.position.clone().add(new THREE.Vector3(0, 0.16, 0));
    const end = start.clone().addScaledVector(direction, 9);
    this.aimLine.geometry.setFromPoints([start, end]);
    this.aimMarker.position.copy(end);
  }

  private fireArrow(direction: THREE.Vector3, damage = this.player.stats.bowDamage) {
    this.fireCooldown = 0.42;
    direction.y = 0.035;
    direction.normalize();
    const projectileColor = this.player.characterClass === "mago" ? 0x9b79ff : this.player.characterClass === "guerreiro" ? 0xe18a63 : 0xd7c29a;
    const arrowMat = new THREE.MeshStandardMaterial({ color: projectileColor, emissive: this.player.characterClass === "mago" ? 0x5636aa : 0x000000, emissiveIntensity: 0.45, metalness: 0.25, roughness: 0.5 });
    const geometry = this.player.characterClass === "mago" ? new THREE.SphereGeometry(0.13, 8, 8) : new THREE.CylinderGeometry(0.025, 0.025, 0.62, 6);
    const mesh = new THREE.Mesh(geometry, arrowMat);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.copy(this.player.object.position).add(new THREE.Vector3(0, 1.05, 0)).addScaledVector(direction, 0.65);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    mesh.castShadow = true;
    this.scene.add(mesh);
    this.arrows.push({ mesh, velocity: direction.multiplyScalar(15), life: 1.2, damage });
  }

  private updateArrows(dt: number) {
    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const arrow = this.arrows[i];
      const previousPosition = arrow.mesh.position.clone();
      const nextPosition = previousPosition.clone().addScaledVector(arrow.velocity, dt);
      arrow.life -= dt;

      // Paredes bloqueiam a flecha antes de qualquer teste de dano em inimigos.
      if (this.collision.blocksProjectile(previousPosition, nextPosition)) {
        this.scene.remove(arrow.mesh);
        arrow.mesh.geometry.dispose();
        (arrow.mesh.material as THREE.Material).dispose();
        this.arrows.splice(i, 1);
        continue;
      }

      arrow.mesh.position.copy(nextPosition);
      let hit = false;
      for (const mob of this.mobs) {
        if (!mob.alive) continue;
        const dx = arrow.mesh.position.x - mob.root.position.x;
        const dz = arrow.mesh.position.z - mob.root.position.z;
        if (dx * dx + dz * dz < 0.72 * 0.72 && Math.abs(arrow.mesh.position.y - (mob.root.position.y + 0.45)) < 1.15) {
          mob.hp -= arrow.damage;
          const ratio = Math.max(0.01, mob.hp / mob.maxHp);
          mob.hpFill.scale.x = ratio;
          mob.hpFill.position.x = -0.43 * (1 - ratio);
          hit = true;
          if (mob.hp <= 0) this.killMob(mob);
          break;
        }
      }
      if (!hit) hit = this.hitSpecialEnemy(arrow.mesh.position, arrow.damage);
      if (hit || arrow.life <= 0) {
        this.scene.remove(arrow.mesh);
        arrow.mesh.geometry.dispose();
        (arrow.mesh.material as THREE.Material).dispose();
        this.arrows.splice(i, 1);
      }
    }
  }

  private updateMobs(dt: number) {
    for (const mob of this.mobs) {
      if (!mob.alive) continue;
      mob.attackTimer = Math.max(0, mob.attackTimer - dt);
      const toPlayer = new THREE.Vector3().subVectors(this.player.object.position, mob.root.position);
      toPlayer.y = 0;
      const distance = toPlayer.length();
      let direction = new THREE.Vector3();
      if (distance < 8) direction = toPlayer.normalize();
      else {
        mob.wanderTimer -= dt;
        if (mob.wanderTimer <= 0) {
          mob.wanderTimer = 1.5 + Math.random() * 2.5;
          mob.wander.set(Math.random() - 0.5, 0, Math.random() - 0.5).normalize();
        }
        direction.copy(mob.wander);
      }
      if (distance > 1.05) this.collision.move(mob.root.position, direction.x * mob.speed * dt, direction.z * mob.speed * dt);
      mob.root.position.y = Math.abs(Math.sin(performance.now() * 0.004 + mob.root.position.x)) * 0.07;
      if (distance < 1.15 && mob.attackTimer <= 0) {
        mob.attackTimer = 1.15;
        if (!this.player.isInvulnerable) this.player.stats.hp = Math.max(0, this.player.stats.hp - Math.max(1, 7 * (this.input.state.defending ? 0.38 : 1) - this.player.stats.armorDefense - this.player.stats.defense * 0.25));
        this.showMessage("Um monstro acertou você!");
      }
    }
  }

  private killMob(mob: Mob) {
    mob.alive = false;
    this.scene.remove(mob.root);
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.2, 0),
      new THREE.MeshStandardMaterial({ color: 0x62d9d0, emissive: 0x176b69, emissiveIntensity: 0.8, metalness: 0.35, roughness: 0.25 })
    );
    crystal.position.copy(mob.root.position).setY(0.28);
    crystal.castShadow = true;
    this.scene.add(crystal);
    this.drops.push({ mesh: crystal, value: 20, life: 30 });
    this.player.stats.xp += 25;
    if (this.player.stats.xp >= this.player.stats.xpNext) {
      this.player.stats.xp -= this.player.stats.xpNext;
      this.player.stats.level += 1;
      this.player.stats.xpNext = Math.floor(this.player.stats.xpNext * 1.35);
      this.player.stats.hpMax += 10;
      this.player.stats.hp = this.player.stats.hpMax;
      this.showMessage("NÍVEL " + this.player.stats.level + "! Vida máxima aumentou.");
    } else this.showMessage("Monstro derrotado! +25 XP");
  }

  private updateDrops(dt: number) {
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const drop = this.drops[i];
      drop.life -= dt;
      drop.mesh.rotation.y += dt * 2.4;
      drop.mesh.position.y = 0.28 + Math.sin(performance.now() * 0.004 + i) * 0.08;
      if (drop.mesh.position.distanceTo(this.player.object.position) < 1.25) {
        this.player.stats.gold += drop.value;
        this.scene.remove(drop.mesh);
        drop.mesh.geometry.dispose();
        (drop.mesh.material as THREE.Material).dispose();
        this.drops.splice(i, 1);
        this.showMessage("+20 moedas coletadas!");
      } else if (drop.life <= 0) {
        this.scene.remove(drop.mesh);
        this.drops.splice(i, 1);
      }
    }
  }

  private interact() {
    if (this.chest && !this.chestUsed && this.chest.position.distanceTo(this.player.object.position) < 2.2) {
      this.chestUsed = true;
      this.player.stats.gold += 100;
      this.player.stats.xp += 50;
      this.chest.rotation.y = 0.18;
      this.showMessage("Baú aberto! +100 moedas e +50 XP");
      this.updateInventory();
      return;
    }
    this.showMessage("Chegue mais perto de um baú para abrir.");
  }

  private updateHud() {
    if (this.xpFill) this.xpFill.style.width = Math.min(100, this.player.stats.xp / this.player.stats.xpNext * 100) + "%";
    if (this.xpLabel) this.xpLabel.textContent = this.player.stats.xp + " / " + this.player.stats.xpNext + " XP";
    if (this.levelLabel) this.levelLabel.textContent = "NÍVEL " + this.player.stats.level;
    if (this.goldLabel) this.goldLabel.textContent = this.player.stats.gold + " moedas";
  }

  private updateInventory() {
    const info = document.querySelector<HTMLElement>("#inventory-info");
    if (info) info.textContent = "Nível " + this.player.stats.level + " · " + this.player.stats.gold + " moedas · Arco e flecha equipado";
  }

  private showMessage(message: string) {
    if (!this.messageEl) return;
    this.messageEl.textContent = message;
    this.messageEl.classList.add("visible");
    this.messageTimer = 2.4;
  }
}
