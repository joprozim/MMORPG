import * as THREE from "three";
import type { DungeonData } from "./DungeonGenerator";

/**
 * Colisão circular no plano XZ. Células WALL e EMPTY são sólidas;
 * todas as demais células do mapa são caminháveis.
 */
export class DungeonCollision {
  private readonly radius = 0.28;

  constructor(private readonly dungeon: DungeonData, private readonly cellSize = 1) {}

  move(position: THREE.Vector3, deltaX: number, deltaZ: number) {
    const distance = Math.hypot(deltaX, deltaZ);
    const maxStep = this.cellSize * 0.2;
    const steps = Math.max(1, Math.ceil(distance / maxStep));
    const stepX = deltaX / steps;
    const stepZ = deltaZ / steps;

    // Separar os eixos permite deslizar pela parede em vez de travar nos cantos.
    for (let i = 0; i < steps; i++) {
      const nextX = position.x + stepX;
      if (!this.isBlocked(nextX, position.z)) position.x = nextX;

      const nextZ = position.z + stepZ;
      if (!this.isBlocked(position.x, nextZ)) position.z = nextZ;
    }
  }


  /**
   * Verifica todo o segmento percorrido por um projétil.
   * A amostragem impede que flechas rápidas atravessem paredes entre frames.
   */
  blocksProjectile(from: THREE.Vector3, to: THREE.Vector3) {
    const distance = Math.hypot(to.x - from.x, to.z - from.z);
    const steps = Math.max(1, Math.ceil(distance / (this.cellSize * 0.08)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const x = THREE.MathUtils.lerp(from.x, to.x, t);
      const z = THREE.MathUtils.lerp(from.z, to.z, t);
      if (this.isBlocked(x, z)) return true;
    }
    return false;
  }

  private isBlocked(worldX: number, worldZ: number) {
    const halfWidth = this.dungeon.width * this.cellSize / 2;
    const halfHeight = this.dungeon.height * this.cellSize / 2;
    const radius = this.radius;

    // Limites externos do mapa (as células são centralizadas em x - largura/2).
    const minWorldX = -halfWidth - this.cellSize / 2 + radius;
    const maxWorldX = halfWidth - this.cellSize / 2 - radius;
    const minWorldZ = -halfHeight - this.cellSize / 2 + radius;
    const maxWorldZ = halfHeight - this.cellSize / 2 - radius;
    if (worldX < minWorldX || worldX > maxWorldX || worldZ < minWorldZ || worldZ > maxWorldZ) return true;

    const minCellX = Math.floor((worldX - radius) / this.cellSize + this.dungeon.width / 2 + 0.5);
    const maxCellX = Math.floor((worldX + radius) / this.cellSize + this.dungeon.width / 2 + 0.5);
    const minCellZ = Math.floor((worldZ - radius) / this.cellSize + this.dungeon.height / 2 + 0.5);
    const maxCellZ = Math.floor((worldZ + radius) / this.cellSize + this.dungeon.height / 2 + 0.5);

    for (let x = minCellX; x <= maxCellX; x++) {
      for (let z = minCellZ; z <= maxCellZ; z++) {
        const kind = this.dungeon.grid[x]?.[z];
        if (kind === undefined) return true;
        if (kind !== "EMPTY" && kind !== "WALL" && kind !== "LOCKED_DOOR") continue;

        const centerX = (x - this.dungeon.width / 2) * this.cellSize;
        const centerZ = (z - this.dungeon.height / 2) * this.cellSize;
        const closestX = THREE.MathUtils.clamp(worldX, centerX - this.cellSize / 2, centerX + this.cellSize / 2);
        const closestZ = THREE.MathUtils.clamp(worldZ, centerZ - this.cellSize / 2, centerZ + this.cellSize / 2);
        const dx = worldX - closestX;
        const dz = worldZ - closestZ;
        if (dx * dx + dz * dz < radius * radius) return true;
      }
    }
    return false;
  }
}
