import * as THREE from "three";
import type { DungeonData } from "./DungeonGenerator";

export class ChunkBuilder {
  constructor(private scene: THREE.Scene) {}
  private variation(x: number, z: number) {
    const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  build(dungeon: DungeonData, cellSize = 1) {
    const root = new THREE.Group();
    root.name = "Dungeon";
    const walkable: { x: number; z: number; kind: string }[] = [];
    const walls: { x: number; z: number }[] = [];
    for (let x = 0; x < dungeon.width; x++) for (let z = 0; z < dungeon.height; z++) {
      const kind = dungeon.grid[x][z];
      if (kind === "EMPTY") continue;
      const tile = { x: (x - dungeon.width / 2) * cellSize, z: (z - dungeon.height / 2) * cellSize };
      if (kind === "WALL") walls.push(tile);
      else walkable.push({ ...tile, kind });
    }
    const base = new THREE.Mesh(new THREE.BoxGeometry(dungeon.width * cellSize, 0.28, dungeon.height * cellSize), new THREE.MeshStandardMaterial({ color: 0x202832, roughness: 1 }));
    base.position.y = -0.25; base.receiveShadow = true; root.add(base);

    const floorGeo = new THREE.BoxGeometry(cellSize * 0.94, 0.12, cellSize * 0.94);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
    const floors = new THREE.InstancedMesh(floorGeo, floorMat, walkable.length);
    const dummy = new THREE.Object3D(), color = new THREE.Color();
    walkable.forEach((tile, i) => {
      dummy.position.set(tile.x, -0.08, tile.z); dummy.updateMatrix(); floors.setMatrixAt(i, dummy.matrix);
      const noise = this.variation(tile.x, tile.z);
      color.setHex(tile.kind === "CORRIDOR" ? 0x555b63 : 0x77736b).multiplyScalar(0.88 + noise * 0.18);
      if (tile.kind === "LOCKED_DOOR") color.setHex(0x493c42);
      if (tile.kind === "SPAWN") color.setHex(0x496b68);
      if (tile.kind === "BOSS") color.setHex(0x65434d);
      floors.setColorAt(i, color);
    });
    floors.instanceMatrix.needsUpdate = true;
    if (floors.instanceColor) floors.instanceColor.needsUpdate = true;
    floors.receiveShadow = true; root.add(floors);

    const wallGeo = new THREE.BoxGeometry(cellSize * 0.96, 2.05, cellSize * 0.96);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94 });
    const wallMesh = new THREE.InstancedMesh(wallGeo, wallMat, walls.length);
    const capGeo = new THREE.BoxGeometry(cellSize * 1.01, 0.16, cellSize * 1.01);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 });
    const caps = new THREE.InstancedMesh(capGeo, capMat, walls.length);
    walls.forEach((wall, i) => {
      const noise = this.variation(wall.x, wall.z);
      dummy.position.set(wall.x, 0.94, wall.z); dummy.updateMatrix(); wallMesh.setMatrixAt(i, dummy.matrix);
      color.setHex(0x39434d).multiplyScalar(0.82 + noise * 0.2); wallMesh.setColorAt(i, color);
      dummy.position.set(wall.x, 2.04, wall.z); dummy.updateMatrix(); caps.setMatrixAt(i, dummy.matrix);
      color.setHex(0x59636b).multiplyScalar(0.78 + noise * 0.16); caps.setColorAt(i, color);
    });
    wallMesh.instanceMatrix.needsUpdate = true; caps.instanceMatrix.needsUpdate = true;
    if (wallMesh.instanceColor) wallMesh.instanceColor.needsUpdate = true;
    if (caps.instanceColor) caps.instanceColor.needsUpdate = true;
    wallMesh.castShadow = true; wallMesh.receiveShadow = true; caps.castShadow = true; caps.receiveShadow = true;
    root.add(wallMesh, caps);

    const markerGeo = new THREE.CylinderGeometry(cellSize * 0.2, cellSize * 0.25, 0.12, 6);
    const markerMats: Record<string, THREE.MeshStandardMaterial> = {
      SPAWN: new THREE.MeshStandardMaterial({ color: 0x48d9bd, emissive: 0x126b62, emissiveIntensity: 0.7, roughness: 0.42 }),
      BOSS: new THREE.MeshStandardMaterial({ color: 0xd45a69, emissive: 0x641d2c, emissiveIntensity: 0.8, roughness: 0.42 }),
      CHEST: new THREE.MeshStandardMaterial({ color: 0xe8b65c, emissive: 0x70420c, emissiveIntensity: 0.55, roughness: 0.48 })
    };
    for (const tile of walkable) {
      const mat = markerMats[tile.kind];
      if (!mat) continue;
      const marker = new THREE.Mesh(markerGeo, mat);
      marker.position.set(tile.x, 0.025, tile.z); marker.castShadow = true; root.add(marker);
    }
    this.scene.add(root);
    return root;
  }
}