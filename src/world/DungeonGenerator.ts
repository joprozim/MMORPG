export type CellKind = "EMPTY" | "ROOM" | "CORRIDOR" | "WALL" | "CHEST" | "SPAWN" | "BOSS";
export type DungeonRoom = { x: number; z: number; w: number; h: number };
export type DungeonData = {
  width: number; height: number; grid: CellKind[][]; rooms: DungeonRoom[];
  spawn: { x: number; z: number }; boss: { x: number; z: number };
};
const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export class DungeonGenerator {
  generate({ width, height, roomCount = 8 }: { width: number; height: number; seed?: number; roomCount?: number; cellSize?: number }): DungeonData {
    const grid: CellKind[][] = Array.from({ length: width }, () => Array<CellKind>(height).fill("EMPTY"));
    const rooms: DungeonRoom[] = [];
    for (let attempts = 0; rooms.length < roomCount && attempts < 700; attempts++) {
      const w = randInt(5, 8), h = randInt(5, 8);
      const x = randInt(2, width - w - 2), z = randInt(2, height - h - 2);
      let overlaps = false;
      for (let i = x - 1; i <= x + w && !overlaps; i++)
        for (let k = z - 1; k <= z + h; k++)
          if (grid[i]?.[k] === "ROOM") { overlaps = true; break; }
      if (overlaps) continue;
      for (let i = x; i < x + w; i++) for (let k = z; k < z + h; k++) grid[i][k] = "ROOM";
      rooms.push({ x, z, w, h });
    }
    if (rooms.length === 0) throw new Error("Não foi possível gerar salas para a masmorra.");
    const centers = rooms.map(r => ({ x: Math.floor(r.x + r.w / 2), z: Math.floor(r.z + r.h / 2) }));
    for (let i = 1; i < centers.length; i++) {
      const a = centers[i - 1], b = centers[i];
      const stepX = a.x <= b.x ? 1 : -1;
      for (let x = a.x; x !== b.x; x += stepX) if (grid[x][a.z] === "EMPTY") grid[x][a.z] = "CORRIDOR";
      const stepZ = a.z <= b.z ? 1 : -1;
      for (let z = a.z; z !== b.z; z += stepZ) if (grid[b.x][z] === "EMPTY") grid[b.x][z] = "CORRIDOR";
    }
    for (let x = 1; x < width - 1; x++) for (let z = 1; z < height - 1; z++) {
      if (grid[x][z] !== "EMPTY") continue;
      if ([grid[x+1][z], grid[x-1][z], grid[x][z+1], grid[x][z-1]].some(v => v === "ROOM" || v === "CORRIDOR")) grid[x][z] = "WALL";
    }
    const spawn = centers[0], boss = centers[centers.length - 1];
    grid[spawn.x][spawn.z] = "SPAWN";
    grid[boss.x][boss.z] = "BOSS";
    if (rooms.length > 2) {
      const chest = centers[Math.floor(centers.length / 2)];
      grid[chest.x][chest.z] = "CHEST";
    }
    return { width, height, grid, rooms, spawn, boss };
  }
}