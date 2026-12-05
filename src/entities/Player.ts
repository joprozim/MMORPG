import * as THREE from "three";
import type { InputManager } from "../core/InputManager";
import { DungeonCollision } from "../world/DungeonCollision";
import type { DungeonData } from "../world/DungeonGenerator";

export class Player {
  readonly object = new THREE.Group();
  readonly stats = { hp: 100, hpMax: 100, speed: 6, level: 1, xp: 0, xpNext: 100, gold: 0, bowDamage: 30, armorDefense: 0 };
  private time = 0;
  private collision: DungeonCollision;
  private leftBoot: THREE.Mesh;
  private rightBoot: THREE.Mesh;
  private bow: THREE.Group;

  constructor(private input: InputManager, dungeon: DungeonData, cellSize = 1) {
    this.collision = new DungeonCollision(dungeon, cellSize);
    const armor = new THREE.MeshStandardMaterial({ color: 0x315d78, roughness: 0.58, metalness: 0.18 });
    const armorLight = new THREE.MeshStandardMaterial({ color: 0x5791aa, roughness: 0.5, metalness: 0.22 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xd2a982, roughness: 0.82 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x202a35, roughness: 0.86 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x98602e, roughness: 0.68 });
    const string = new THREE.MeshStandardMaterial({ color: 0xd9d0b8, roughness: 0.7 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.55, 4, 8), armor);
    body.position.y = 0.78; body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skin);
    head.position.y = 1.36; head.castShadow = true;
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.235, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), dark);
    hood.position.y = 1.42; hood.castShadow = true;
    const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.2, 0.38), armorLight);
    shoulders.position.y = 1.08; shoulders.castShadow = true;
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.12, 0.4), dark); belt.position.y = 0.55;
    this.leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.3), dark);
    this.leftBoot.position.set(-0.14, 0.12, 0.04);
    this.rightBoot = this.leftBoot.clone(); this.rightBoot.position.x = 0.14;

    this.bow = new THREE.Group();
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.035, 6, 18, Math.PI * 1.15), wood);
    arc.rotation.z = -Math.PI * 0.58;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.57, 5), string);
    cord.position.x = 0.02;
    this.bow.add(arc, cord);
    this.bow.position.set(0.39, 0.88, 0.12);
    this.bow.rotation.y = -0.18;
    this.bow.traverse(child => { if (child instanceof THREE.Mesh) child.castShadow = true; });
    this.object.add(body, head, hood, shoulders, belt, this.leftBoot, this.rightBoot, this.bow);
  }

  setPosition(x: number, z: number) { this.object.position.set(x, 0, z); }

  update(dt: number) {
    const { moveX, moveZ, mouseWorld } = this.input.state;
    const length = Math.hypot(moveX, moveZ);
    if (length > 0.001) {
      const distance = this.stats.speed * Math.min(dt, 0.05);
      const deltaX = (moveX / Math.max(1, length)) * distance;
      const deltaZ = -(moveZ / Math.max(1, length)) * distance;
      this.collision.move(this.object.position, deltaX, deltaZ);
      this.time += dt * 10;
      this.object.position.y = Math.abs(Math.sin(this.time)) * 0.045;
      this.leftBoot.rotation.x = Math.sin(this.time) * 0.48;
      this.rightBoot.rotation.x = -Math.sin(this.time) * 0.48;
      this.bow.rotation.x = Math.sin(this.time) * 0.08;
    } else {
      this.object.position.y = THREE.MathUtils.lerp(this.object.position.y, 0, Math.min(1, dt * 12));
      this.leftBoot.rotation.x = THREE.MathUtils.lerp(this.leftBoot.rotation.x, 0, dt * 10);
      this.rightBoot.rotation.x = THREE.MathUtils.lerp(this.rightBoot.rotation.x, 0, dt * 10);
      this.bow.rotation.x = THREE.MathUtils.lerp(this.bow.rotation.x, 0, dt * 8);
    }
    const dx = mouseWorld.x - this.object.position.x, dz = mouseWorld.z - this.object.position.z;
    if (dx * dx + dz * dz > 0.01) {
      const target = Math.atan2(dx, dz);
      this.object.rotation.y = THREE.MathUtils.lerp(this.object.rotation.y, target, Math.min(1, dt * 12));
    }
  }
}