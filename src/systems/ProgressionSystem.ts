import * as THREE from "three";
import type { InputManager } from "../core/InputManager";
import type { Player } from "../entities/Player";
import type { DungeonData } from "../world/DungeonGenerator";
import { DungeonCollision } from "../world/DungeonCollision";

type Enemy={root:THREE.Group;hp:number;max:number;speed:number;damage:number;kind:"bat"|"golem"|"boss";cool:number;bar:THREE.Mesh;alive:boolean};
type Loot={mesh:THREE.Mesh;kind:"gold"|"potion"|"bow"|"armor";value:number};
type Item={name:string;slot:"bow"|"armor";power:number;desc:string};

export class ProgressionSystem {
 private enemies:Enemy[]=[]; private loot:Loot[]=[]; private collision:DungeonCollision;
 private prev=[false,false,false]; private cooldown=[0,0,0]; private kills=0; private bossDown=false;
 private items:Item[]=[{name:"Arco de Aprendiz",slot:"bow",power:30,desc:"Dano básico: 30"},{name:"Túnica do Viajante",slot:"armor",power:0,desc:"Proteção básica"}];
 private bow=0; private armor=1; private potions=1; private panel=document.querySelector<HTMLElement>("#inventory-panel");
 private quest=document.querySelector<HTMLElement>("#quest-panel"); private msg=document.querySelector<HTMLElement>("#game-message");
 constructor(private scene:THREE.Scene,private input:InputManager,private player:Player,private dungeon:DungeonData){
  this.collision=new DungeonCollision(dungeon,1); this.spawnSpecialEnemies();
  this.panel?.addEventListener("click",e=>{const b=(e.target as HTMLElement).closest<HTMLButtonElement>("[data-gear]");if(!b)return;const i=Number(b.dataset.gear),it=this.items[i];if(!it)return;if(it.slot==="bow"){this.bow=i;this.player.stats.bowDamage=it.power;}else{this.armor=i;this.player.stats.armorDefense=it.power;this.player.setArmorVisual(it.power);}this.renderInventory();this.say(it.name+" equipado!");});
 }
 private pos(x:number,z:number){return new THREE.Vector3(x-this.dungeon.width/2,0,z-this.dungeon.height/2);}
 private spawnSpecialEnemies(){
  this.dungeon.rooms.slice(1,-1).forEach((r,i)=>{const kind=i%3===0?"golem":"bat";this.makeEnemy(this.pos(r.x+Math.floor(r.w/2),r.z+Math.floor(r.h/2)),kind);});
  const r=this.dungeon.rooms[this.dungeon.rooms.length-1];if(r)this.makeEnemy(this.pos(r.x+Math.floor(r.w/2),r.z+Math.floor(r.h/2)),"boss");
 }
 private makeEnemy(p:THREE.Vector3,kind:Enemy["kind"]){
  const boss=kind==="boss",size=boss?1.1:kind==="golem"?.65:.38,color=boss?0xa92f49:kind==="golem"?0x8a7968:0x9272c9;
  const root=new THREE.Group();const body=new THREE.Mesh(boss||kind==="golem"?new THREE.DodecahedronGeometry(size):new THREE.SphereGeometry(size,10,8),new THREE.MeshStandardMaterial({color,roughness:.72,emissive:boss?0x4a0812:0,emissiveIntensity:.35}));
  body.position.y=size;body.castShadow=true;root.add(body);
  if(kind==="bat"){const wingMat=new THREE.MeshStandardMaterial({color:0x55416d});for(const s of [-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(.55,.08,.3),wingMat);w.position.set(s*.4,.35,0);root.add(w);}}
  const max=boss?520:kind==="golem"?125:45,w=boss?2.2:.85;
  const bg=new THREE.Mesh(new THREE.BoxGeometry(w,.1,.06),new THREE.MeshBasicMaterial({color:0x21191c}));bg.position.y=size*2+.28;
  const bar=new THREE.Mesh(new THREE.BoxGeometry(w-.04,.06,.07),new THREE.MeshBasicMaterial({color:boss?0xffb34c:0xe05259}));bar.position.set(0,size*2+.29,.04);
  root.add(bg,bar);root.position.copy(p);this.scene.add(root);
  this.enemies.push({root,hp:max,max,speed:boss?1.25:kind==="golem"?.75:2.2,damage:boss?18:kind==="golem"?12:6,cool:1,bar,alive:true,kind});
 }
 hitByArrow(position:THREE.Vector3,damage:number):boolean {
  for(const e of this.enemies){
   if(!e.alive)continue;
   const dx=e.root.position.x-position.x,dz=e.root.position.z-position.z;
   const radius=e.kind==="boss"?1.25:e.kind==="golem"?.82:.62;
   if(dx*dx+dz*dz<radius*radius && Math.abs((e.root.position.y+(e.kind==="bat"?.55:e.kind==="boss"?1.1:.65))-position.y)<1.35){
    e.hp-=damage;this.bar(e);if(e.hp<=0)this.kill(e);return true;
   }
  }
  return false;
 }
 update(dt:number){
  this.cooldown=this.cooldown.map(x=>Math.max(0,x-dt));
  [this.input.state.ability1,this.input.state.ability2,this.input.state.ability3].forEach((v,i)=>{if(v&&!this.prev[i])this.skill(i);this.prev[i]=v;});
  this.updateEnemies(dt);this.updateLoot(dt);this.renderQuest();
  if(this.panel?.classList.contains("open"))this.renderInventory();
 }
 private skill(i:number){
  if(this.cooldown[i]>0){this.say("Habilidade recarregando.");return;}
  if(i===0){
   const dir=this.input.state.aimDirection.clone().setY(0).normalize();if(dir.lengthSq()<.01)dir.set(0,0,-1);
   for(const spread of [-.16,0,.16]){const d=dir.clone().applyAxisAngle(new THREE.Vector3(0,1,0),spread);const p=this.player.object.position.clone().add(new THREE.Vector3(0,1,0));const bolt=new THREE.Mesh(new THREE.SphereGeometry(.13,8,8),new THREE.MeshBasicMaterial({color:0xffd27a}));bolt.position.copy(p).addScaledVector(d,.8);this.scene.add(bolt);let life=0;const hit=()=>{if(life++>16){this.scene.remove(bolt);return;}bolt.position.addScaledVector(d,.65);const e=this.enemies.find(m=>m.alive&&m.root.position.distanceTo(bolt.position)<.9);if(e){e.hp-=this.player.stats.bowDamage*.8;this.bar(e);if(e.hp<=0)this.kill(e);this.scene.remove(bolt);return;}requestAnimationFrame(hit);};requestAnimationFrame(hit);}
   this.cooldown[0]=7;this.say("Rajada tripla!");
  }else if(i===1){if(this.potions<1){this.say("Sem poções!");return;}this.potions--;this.player.stats.hp=Math.min(this.player.stats.hpMax,this.player.stats.hp+45);this.cooldown[1]=18;this.say("Poção: +45 HP.");}
  else{let n=0;for(const e of this.enemies)if(e.alive&&e.root.position.distanceTo(this.player.object.position)<3.7){e.hp-=65;this.bar(e);n++;if(e.hp<=0)this.kill(e);}this.cooldown[2]=14;this.say("Explosão arcana! "+n+" inimigos atingidos.");}
 }
 private bar(e:Enemy){const r=Math.max(.01,e.hp/e.max);e.bar.scale.x=r;e.bar.position.x=-.4*(1-r);}
 private updateEnemies(dt:number){
  for(const e of this.enemies){if(!e.alive)continue;e.cool-=dt;const d=this.player.object.position.clone().sub(e.root.position);d.y=0;const dist=d.length();if(dist>1.25)this.collision.move(e.root.position,d.normalize().x*e.speed*dt,d.normalize().z*e.speed*dt);e.root.position.y=(e.kind==="bat"?.55:0)+Math.abs(Math.sin(performance.now()*.005+e.root.position.x))*.07;if(e.kind==="boss"&&e.hp<e.max*.5)e.speed=2;
   if(dist<(e.kind==="boss"?2:1.25)&&e.cool<=0){e.cool=e.kind==="boss"?1.3:1.5;this.player.stats.hp=Math.max(0,this.player.stats.hp-Math.max(1,e.damage-this.player.stats.armorDefense-this.player.stats.defense*.25-(this.input.state.defending?e.damage*.55:0)));this.say(e.kind==="boss"?"O Guardião lançou um golpe pesado!":"Uma criatura acertou você!");}
  }
 }
 private kill(e:Enemy){if(!e.alive)return;e.alive=false;this.scene.remove(e.root);this.kills++;this.player.stats.xp+=e.kind==="boss"?250:e.kind==="golem"?50:30;
  const add=(kind:Loot["kind"],value:number,color:number)=>{const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.2),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.4}));mesh.position.copy(e.root.position).setY(.3);this.scene.add(mesh);this.loot.push({mesh,kind,value});};
  add("gold",e.kind==="boss"?150:25,0x64d9d0);if(e.kind==="boss"){this.bossDown=true;add("bow",0,0xf0c76a);add("armor",0,0x719acb);this.say("GUARDIÃO DERROTADO! Missão concluída!");}else if(Math.random()<.25)add("potion",1,0xd84b69);
  while(this.player.stats.xp>=this.player.stats.xpNext){this.player.stats.xp-=this.player.stats.xpNext;this.player.stats.level++;this.player.stats.xpNext=Math.floor(this.player.stats.xpNext*1.35);this.player.stats.hpMax+=10;this.player.stats.hp=this.player.stats.hpMax;this.say("Nível "+this.player.stats.level+"!");}
 }
 private updateLoot(dt:number){for(let i=this.loot.length-1;i>=0;i--){const l=this.loot[i];l.mesh.rotation.y+=dt*2;l.mesh.position.y=.3+Math.sin(performance.now()*.004+i)*.07;if(l.mesh.position.distanceTo(this.player.object.position)<1.2){if(l.kind==="gold")this.player.stats.gold+=l.value;if(l.kind==="potion")this.potions++;if(l.kind==="bow"&&!this.items.some(x=>x.name==="Arco do Caçador"))this.items.push({name:"Arco do Caçador",slot:"bow",power:44,desc:"Dano 44 · Recompensa do Guardião"});if(l.kind==="armor"&&!this.items.some(x=>x.name==="Armadura do Guardião"))this.items.push({name:"Armadura do Guardião",slot:"armor",power:8,desc:"Reduz 8 de dano recebido"});this.scene.remove(l.mesh);l.mesh.geometry.dispose();(l.mesh.material as THREE.Material).dispose();this.loot.splice(i,1);this.say(l.kind==="gold"?"+"+l.value+" moedas coletadas!":"Item coletado! Confira a mochila.");}}}
 private renderQuest(){if(this.quest)this.quest.textContent=this.bossDown?"MISSÃO CONCLUÍDA · Guardião derrotado": "MISSÃO: "+Math.min(5,this.kills)+"/5 criaturas · encontre o Guardião";}
 private renderInventory(){if(!this.panel)return;const list=this.items.map((it,i)=>{const on=it.slot==="bow"?i===this.bow:i===this.armor;return '<div class="inventory-item"><div><strong>'+it.name+'</strong><small>'+it.desc+'</small></div><button data-gear="'+i+'" '+(on?"disabled":"")+'>'+(on?"EQUIPADO":"EQUIPAR")+'</button></div>';}).join("");const p=this.panel.querySelector(".inventory-list");if(p)p.innerHTML=list;const info=this.panel.querySelector("#inventory-info");if(info)info.textContent="Nível "+this.player.stats.level+" · "+this.player.stats.gold+" moedas · "+this.potions+" poção(ões)";}
 private say(t:string){if(!this.msg)return;this.msg.textContent=t;this.msg.classList.add("visible");}
}
