export type CellKind = "EMPTY" | "ROOM" | "CORRIDOR" | "WALL" | "CHEST" | "SPAWN" | "BOSS" | "LOCKED_DOOR";
export type DungeonRoom = { x:number; z:number; w:number; h:number };
export type GridPoint = { x:number; z:number };
export type DungeonData = { width:number; height:number; grid:CellKind[][]; rooms:DungeonRoom[]; spawn:GridPoint; boss:GridPoint; key:GridPoint; gate:GridPoint };
const randInt=(min:number,max:number)=>Math.floor(Math.random()*(max-min+1))+min;
export class DungeonGenerator {
 generate({width,height,roomCount=12}:{width:number;height:number;seed?:number;roomCount?:number;cellSize?:number}):DungeonData {
  const grid:CellKind[][]=Array.from({length:width},()=>Array<CellKind>(height).fill("EMPTY"));const rooms:DungeonRoom[]=[];
  for(let attempts=0;rooms.length<roomCount&&attempts<1800;attempts++){const w=randInt(6,10),h=randInt(6,10),x=randInt(3,width-w-3),z=randInt(3,height-h-3);let overlaps=false;
   for(let i=x-1;i<=x+w&&!overlaps;i++)for(let k=z-1;k<=z+h;k++)if(grid[i]?.[k]==="ROOM"){overlaps=true;break;}
   if(overlaps)continue;for(let i=x;i<x+w;i++)for(let k=z;k<z+h;k++)grid[i][k]="ROOM";rooms.push({x,z,w,h});}
  if(rooms.length<5)throw new Error("Não foi possível gerar salas suficientes para a masmorra.");
  const centers=rooms.map(r=>({x:Math.floor(r.x+r.w/2),z:Math.floor(r.z+r.h/2)}));let gate:GridPoint|undefined;
  for(let i=1;i<centers.length;i++){const a=centers[i-1],b=centers[i],path:GridPoint[]=[];const sx=a.x<=b.x?1:-1;
   for(let x=a.x;x!==b.x;x+=sx){if(grid[x][a.z]==="EMPTY")grid[x][a.z]="CORRIDOR";path.push({x,z:a.z});}
   const sz=a.z<=b.z?1:-1;for(let z=a.z;z!==b.z;z+=sz){if(grid[b.x][z]==="EMPTY")grid[b.x][z]="CORRIDOR";path.push({x:b.x,z});}
   if(i===3&&path.length>2)gate=path[Math.floor(path.length/2)];}
  for(let x=1;x<width-1;x++)for(let z=1;z<height-1;z++){if(grid[x][z]!=="EMPTY")continue;if([grid[x+1][z],grid[x-1][z],grid[x][z+1],grid[x][z-1]].some(v=>v==="ROOM"||v==="CORRIDOR"))grid[x][z]="WALL";}
  const spawn=centers[0],key=centers[1],boss=centers[centers.length-1];if(!gate)throw new Error("Não foi possível posicionar o portão da masmorra.");
  grid[spawn.x][spawn.z]="SPAWN";grid[key.x][key.z]="CHEST";grid[boss.x][boss.z]="BOSS";grid[gate.x][gate.z]="LOCKED_DOOR";
  return {width,height,grid,rooms,spawn,boss,key,gate};
 }
}