import * as THREE from "three";
import type { InputManager } from "../core/InputManager";
import type { DungeonData } from "../world/DungeonGenerator";
import type { Player } from "../entities/Player";
export class DungeonGateSystem {
 private key:THREE.Group;private gate:THREE.Group;private hasKey=false;private opening=false;private openTime=0;private status=document.querySelector<HTMLElement>("#gate-objective");private message=document.querySelector<HTMLElement>("#game-message");
 constructor(private scene:THREE.Scene,private input:InputManager,private player:Player,private dungeon:DungeonData){
  const point=(p:{x:number;z:number})=>new THREE.Vector3(p.x-dungeon.width/2,0,p.z-dungeon.height/2);
  this.key=new THREE.Group();const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshStandardMaterial({color:0x75e7ff,emissive:0x1686b0,emissiveIntensity:1.2,metalness:.45,roughness:.2}));gem.position.y=.72;this.key.add(gem);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.42,.035,6,20),new THREE.MeshBasicMaterial({color:0x9cefff}));ring.rotation.x=Math.PI/2;ring.position.y=.72;this.key.add(ring);this.key.position.copy(point(dungeon.key));this.scene.add(this.key);
  this.gate=new THREE.Group();const stone=new THREE.MeshStandardMaterial({color:0x343b49,roughness:.65}),gold=new THREE.MeshStandardMaterial({color:0xc89b4c,metalness:.7,roughness:.3,emissive:0x68420d,emissiveIntensity:.25});
  const alongX=dungeon.grid[dungeon.gate.x-1]?.[dungeon.gate.z]!=="WALL"&&dungeon.grid[dungeon.gate.x+1]?.[dungeon.gate.z]!=="WALL";
  const postGeo=new THREE.BoxGeometry(.22,2.25,.22),barGeo=new THREE.BoxGeometry(alongX?.18:1.8,.16,alongX?1.8:.18);
  for(const s of [-1,1]){const post=new THREE.Mesh(postGeo,stone);post.position.set(alongX?0:s*.82,1.05,alongX?s*.82:0);post.castShadow=true;this.gate.add(post);}
  for(const y of [.55,1.12,1.72]){const bar=new THREE.Mesh(barGeo,gold);bar.position.y=y;bar.castShadow=true;this.gate.add(bar);}
  const crest=new THREE.Mesh(new THREE.OctahedronGeometry(.2),gold);crest.position.y=1.92;this.gate.add(crest);this.gate.position.copy(point(dungeon.gate));this.scene.add(this.gate);this.renderStatus();
 }
 update(dt:number){this.key.rotation.y+=dt*.9;this.key.position.y=.08+Math.sin(performance.now()*.0025)*.09;
  if(!this.hasKey&&this.player.object.position.distanceTo(this.key.position)<1.25){this.hasKey=true;this.scene.remove(this.key);this.say("Chave antiga encontrada! Procure o portão dourado.");this.renderStatus();}
  if(this.input.state.interactPressed){const d=this.player.object.position.distanceTo(this.gate.position);if(d<2.2&&!this.opening&&this.dungeon.grid[this.dungeon.gate.x][this.dungeon.gate.z]==="LOCKED_DOOR"){this.input.state.interactPressed=false;if(!this.hasKey)this.say("Portão trancado. Encontre a chave azul.");else{this.opening=true;this.dungeon.grid[this.dungeon.gate.x][this.dungeon.gate.z]="CORRIDOR";this.say("Portão ancestral aberto!");this.renderStatus();}}}
  if(this.opening){this.openTime+=dt;this.gate.position.y=Math.min(2.8,this.openTime*2.2);if(this.openTime>1.35){this.scene.remove(this.gate);this.opening=false;}}
 }
 private renderStatus(){if(this.status)this.status.textContent=this.dungeon.grid[this.dungeon.gate.x][this.dungeon.gate.z]!=="LOCKED_DOOR"?"PORTÃO ABERTO · avance até o Guardião":this.hasKey?"CHAVE OBTIDA · abra o portão com ABRIR":"OBJETIVO: encontre a chave azul para abrir o portão";}
 private say(t:string){if(this.message){this.message.textContent=t;this.message.classList.add("visible");}}
}