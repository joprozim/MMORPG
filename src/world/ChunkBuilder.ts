import * as THREE from "three";
import type { DungeonData } from "./DungeonGenerator";

export class ChunkBuilder {
  constructor(private scene: THREE.Scene) {}
  private material(color: number, roughness = 0.9, emissive = 0x000000) {
    return new THREE.MeshStandardMaterial({ color, roughness, emissive, emissiveIntensity: 0.35 });
  }
  build(dungeon: DungeonData, cellSize = 1) {
    const root = new THREE.Group();
    const floorMat = this.material(0x737b69), corridorMat = this.material(0x596653);
    const wallMat = this.material(0x343b39), spawnMat = this.material(0x36d99a, 0.5, 0x08794e);
    const bossMat = this.material(0xb83c55, 0.5, 0x5a1024), chestMat = this.material(0xd89a36, 0.55, 0x65400b);
    const floorGeo = new THREE.BoxGeometry(cellSize, 0.18, cellSize);
    const wallGeo = new THREE.BoxGeometry(cellSize, 2.4, cellSize);
    const markerGeo = new THREE.BoxGeometry(cellSize * 0.56, 0.16, cellSize * 0.56);
    for (let x = 0; x < dungeon.width; x++) for (let z = 0; z < dungeon.height; z++) {
      const kind = dungeon.grid[x][z];
      if (kind === "EMPTY") continue;
      const wx = (x - dungeon.width / 2) * cellSize, wz = (z - dungeon.height / 2) * cellSize;
      if (kind === "WALL") {
        const wall = new THREE.Mesh(wallGeo, wallMat);
        wall.position.set(wx, 1.2, wz); wall.castShadow = true; wall.receiveShadow = true; root.add(wall);
        continue;
      }
      const floor = new THREE.Mesh(floorGeo, kind === "CORRIDOR" ? corridorMat : floorMat);
      floor.position.set(wx, -0.09, wz); floor.receiveShadow = true; root.add(floor);
      const markerMat = kind === "SPAWN" ? spawnMat : kind === "BOSS" ? bossMat : kind === "CHEST" ? chestMat : null;
      if (markerMat) {
        const marker = new THREE.Mesh(markerGeo, markerMat);
        marker.position.set(wx, 0.04, wz); marker.castShadow = true; root.add(marker);
      }
    }
    this.scene.add(root);
    return root;
  }
}