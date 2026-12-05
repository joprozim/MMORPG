export type CellKind="EMPTY"|"ROOM"|"CORRIDOR"|"WALL"|"CHEST"|"SPAWN"|"BOSS"|"LOCKED_DOOR"|"SECRET_ROOM"|"SECRET_DOOR";
export type DungeonRoom={x:number;z:number;w:number;h:number};export type GridPoint={x:number;z:number};
export type DungeonData={width:number;height:number;grid:CellKind[][];rooms:DungeonRoom[];spawn:GridPoint;boss:GridPoint;key:GridPoint;gate:GridPoint;secretDoor:GridPoint;secretRoom:GridPoint};
const randInt=(a:number,b:number)=>Math.floor(Math.random()*(b-a+1))+a;
export class DungeonGenerator{
 generate({width,height,roomCount=12}:{width:number;height:number;seed?:number;roomCount?:number;cellSize?:number}):DungeonData{
  const grid:CellKind[][]=Array.from({length:width},()=>Array<CellKind>(height).fill("EMPTY")),rooms:DungeonRoom[]=[];
  for(let attempts=0;rooms.length<roomCount&&attempts<1800;attempts++){const w=randInt(6,10),h=randInt(6,10),x=randInt(3,width-w-3),z=randInt(3,height-h-3);let overlap=false;for(let i=x-1;i<=x+w&&!overlap;i++)for(let k=z-1;k<=z+h;k++)if(grid[i]?.[k]==="ROOM"){overlap=true;break;}if(overlap)continue;for(let i=x;i<x+w;i++)for(let k=z;k<z+h;k++)grid[i][k]="ROOM";rooms.push({x,z,w,h});}
  if(rooms.length<5)throw new Error("Não foi possível gerar salas suficientes para a masmorra.");
  const centers=rooms.map(r=>({x:Math.floor(r.x+r.w/2),z:Math.floor(r.z+r.h/2)}));
  const carve=(a:GridPoint,b:GridPoint)=>{const path:GridPoint[]=[];const sx=a.x<=b.x?1:-1;for(let x=a.x;x!==b.x;x+=sx){if(grid[x][a.z]==="EMPTY")grid[x][a.z]="CORRIDOR";path.push({x,z:a.z});}const sz=a.z<=b.z?1:-1;for(let z=a.z;z!==b.z;z+=sz){if(grid[b.x][z]==="EMPTY")grid[b.x][z]="CORRIDOR";path.push({x:b.x,z});}return path;};
  let gate:GridPoint|undefined;for(let i=1;i<centers.length;i++){const path=carve(centers[i-1],centers[i]);if(i===4&&path.length>2)gate=path[Math.floor(path.length/2)];}
  // Add side loops before and after the locked gate; never connect both progression zones.
  for(const [a,b] of [[0,2],[1,3],[5,7],[8,10],[11,13]])if(centers[b])carve(centers[a],centers[b]);
  let secretRoom:GridPoint|undefined,secretDoor:GridPoint|undefined;
  for(const r of [...rooms].sort((a,b)=>a.x-b.x)){const cx=Math.floor(r.x+r.w/2),cz=Math.floor(r.z+r.h/2),options=[{x:r.x+r.w+3,z:cz},{x:r.x-8,z:cz},{x:cx,z:r.z+r.h+3},{x:cx,z:r.z-8}];
   for(const p of options){const x=p.x,z=p.z;if(x<2||z<2||x+5>=width-2||z+5>=height-2)continue;let free=true;for(let i=x;i<x+5&&free;i++)for(let k=z;k<z+5;k++)if(grid[i]?.[k]!=="EMPTY"){free=false;break;}if(!free)continue;
    for(let i=x;i<x+5;i++)for(let k=z;k<z+5;k++)grid[i][k]="SECRET_ROOM";
    const chamber={x:x+2,z:z+2},edge={x:Math.max(r.x,Math.min(r.x+r.w-1,chamber.x)),z:Math.max(r.z,Math.min(r.z+r.h-1,chamber.z))},path=carve(edge,chamber),door=path[Math.floor(path.length/2)]||chamber;grid[door.x][door.z]="SECRET_DOOR";secretRoom=chamber;secretDoor=door;break;
   }if(secretRoom)break;
  }
  if(!secretRoom||!secretDoor)throw new Error("Não foi possível gerar a sala secreta.");
  for(let x=1;x<width-1;x++)for(let z=1;z<height-1;z++)if(grid[x][z]==="EMPTY"&&[grid[x+1][z],grid[x-1][z],grid[x][z+1],grid[x][z-1]].some(v=>v==="ROOM"||v==="CORRIDOR"||v==="SECRET_ROOM"||v==="SECRET_DOOR"))grid[x][z]="WALL";
  const spawn=centers[0],key=centers[1],boss=centers[centers.length-1];if(!gate)throw new Error("Não foi possível posicionar o portão da masmorra.");grid[spawn.x][spawn.z]="SPAWN";grid[key.x][key.z]="CHEST";grid[boss.x][boss.z]="BOSS";grid[gate.x][gate.z]="LOCKED_DOOR";return{width,height,grid,rooms,spawn,boss,key,gate,secretDoor,secretRoom};
 }
}