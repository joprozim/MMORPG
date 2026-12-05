import * as THREE from "three";
import type { InputManager } from "../core/InputManager";
import { DungeonCollision } from "../world/DungeonCollision";
import type { DungeonData } from "../world/DungeonGenerator";

export class Player {
  readonly object = new THREE.Group();
  readonly stats = { hp: 100, hpMax: 100, speed: 6 };
  private body: THREE.Mesh;
  private head: THREE.Mesh;
  private time = 0;
  private collision: DungeonCollision;

  constructor(private input: InputManager, dungeon: DungeonData, cellSize = 1) {
    this.collision = new DungeonCollision(dungeon, cellSize);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3199e8, roughness: 0.62 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0x8bc9ef, roughness: 0.65 });
    this.body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.9, 0.38), bodyMat);
    this.body.position.y = 0.55; this.body.castShadow = true;
    this.head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), headMat);
    this.head.position.y = 1.2; this.head.castShadow = true;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.75, 0.12), new THREE.MeshStandardMaterial({ color: 0xcbd5df, metalness: 0.65, roughness: 0.3 }));
    blade.position.set(0.43, 0.65, 0.05); blade.rotation.z = -0.35; blade.castShadow = true;
    this.object.add(this.body, this.head, blade);
  }

  setPosition(x: number, z: number) { this.object.position.set(x, 0, z); }

  update(dt: number) {
    const { moveX, moveZ, mouseWorld } = this.input.state;
    const length = Math.hypot(moveX, moveZ);
    if (length > 0.001) {
      // Normalização mantém a mesma velocidade na diagonal; colisão subdivide o passo
      // para evitar atravessar paredes mesmo em quadros mais lentos.
      const distance = this.stats.speed * Math.min(dt, 0.05);
      const deltaX = (moveX / Math.max(1, length)) * distance;
      const deltaZ = -(moveZ / Math.max(1, length)) * distance;
      this.collision.move(this.object.position, deltaX, deltaZ);
      this.time += dt * 10;
      this.object.position.y = Math.abs(Math.sin(this.time)) * 0.045;
    } else {
      this.object.position.y = THREE.MathUtils.lerp(this.object.position.y, 0, Math.min(1, dt * 12));
    }

    const dx = mouseWorld.x - this.object.position.x;
    const dz = mouseWorld.z - this.object.position.z;
    if (dx * dx + dz * dz > 0.01) {
      const target = Math.atan2(dx, dz);
      this.object.rotation.y = THREE.MathUtils.lerp(this.object.rotation.y, target, Math.min(1, dt * 12));
    }
  }
}
