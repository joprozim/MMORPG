import * as THREE from "three";
import type { InputManager } from "../core/InputManager";
import { DungeonCollision } from "../world/DungeonCollision";
import type { DungeonData } from "../world/DungeonGenerator";
export class Player {\n isInvulnerable=false;
 characterClass:"guerreiro"|"arqueiro"|"mago"="arqueiro";
 characterName="Aventureiro";
 readonly object=new THREE.Group();readonly stats={hp:100,hpMax:100,speed:6,level:1,xp:0,xpNext:100,gold:0,bowDamage:30,armorDefense:0,strength:10,defense:5,intelligence:5};
 private collision:DungeonCollision;private gait=0;private leftLeg:THREE.Group;private rightLeg:THREE.Group;private leftArm:THREE.Group;private rightArm:THREE.Group;private torso:THREE.Group;private head:THREE.Group; private armorVisual?:THREE.Group;
 constructor(private input:InputManager,dungeon:DungeonData,cellSize=1){
  this.collision=new DungeonCollision(dungeon,cellSize);
  const armor=new THREE.MeshStandardMaterial({color:0x315d78,roughness:.58,metalness:.18}),trim=new THREE.MeshStandardMaterial({color:0x75b2c4,roughness:.48,metalness:.25}),dark=new THREE.MeshStandardMaterial({color:0x202a35,roughness:.86}),skin=new THREE.MeshStandardMaterial({color:0xd2a982,roughness:.82}),leather=new THREE.MeshStandardMaterial({color:0x80512f,roughness:.82}),metal=new THREE.MeshStandardMaterial({color:0xb4c2c9,metalness:.7,roughness:.32});
  const part=(geo:THREE.BufferGeometry,mat:THREE.Material,y:number)=>{const m=new THREE.Mesh(geo,mat);m.position.y=y;m.castShadow=true;m.receiveShadow=true;return m;};
  this.torso=new THREE.Group();this.torso.position.y=.72;this.torso.add(part(new THREE.CapsuleGeometry(.26,.48,4,8),armor,0),part(new THREE.BoxGeometry(.58,.28,.34),trim,.12),part(new THREE.BoxGeometry(.52,.12,.37),leather,-.22));
  const buckle=part(new THREE.BoxGeometry(.1,.1,.04),metal,-.22);buckle.position.z=.2;this.torso.add(buckle);
  this.head=new THREE.Group();this.head.position.y=.43;this.head.add(part(new THREE.SphereGeometry(.205,12,10),skin,0),part(new THREE.SphereGeometry(.225,12,9,0,Math.PI*2,0,Math.PI*.62),dark,.055));
  const visor=part(new THREE.BoxGeometry(.28,.055,.08),dark,-.015);visor.position.z=.17;this.head.add(visor);this.torso.add(this.head);
  const leg=(x:number)=>{const p=new THREE.Group();p.position.set(x,-.19,0);p.add(part(new THREE.BoxGeometry(.19,.42,.22),armor,-.2));const boot=part(new THREE.BoxGeometry(.21,.15,.31),dark,-.43);boot.position.z=.045;p.add(boot);this.object.add(p);return p;};
  this.leftLeg=leg(-.14);this.rightLeg=leg(.14);
  const arm=(x:number)=>{const p=new THREE.Group();p.position.set(x,.27,0);const upper=part(new THREE.CapsuleGeometry(.085,.28,3,6),armor,-.13);upper.rotation.z=x<0?-.12:.12;p.add(upper,part(new THREE.SphereGeometry(.095,8,8),dark,-.32));this.torso.add(p);return p;};
  this.leftArm=arm(-.36);this.rightArm=arm(.36);
  const bow=new THREE.Group(),wood=new THREE.MeshStandardMaterial({color:0x98602e,roughness:.68}),arc=new THREE.Mesh(new THREE.TorusGeometry(.3,.035,6,18,Math.PI*1.15),wood),cord=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.56,5),new THREE.MeshStandardMaterial({color:0xe3d9c5}));
  arc.rotation.z=-Math.PI*.58;cord.position.x=.02;bow.add(arc,cord);bow.position.set(.12,-.18,.2);this.rightArm.add(bow);this.object.add(this.torso);
 }
 setPosition(x:number,z:number){this.object.position.set(x,0,z);}
 setArmorVisual(power:number){if(!this.armorVisual){this.armorVisual=new THREE.Group();const metal=new THREE.MeshStandardMaterial({color:0xd5b36b,metalness:.62,roughness:.34});for(const x of [-.34,.34]){const pad=new THREE.Mesh(new THREE.SphereGeometry(.17,8,7),metal);pad.position.set(x,1.02,0);pad.castShadow=true;this.armorVisual.add(pad);}const helm=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8,0,Math.PI*2,0,Math.PI*.58),metal);helm.position.set(0,1.62,0);helm.castShadow=true;this.armorVisual.add(helm);this.object.add(this.armorVisual);}this.armorVisual.visible=power>=8;}
 update(dt:number){const {moveX,moveZ,mouseWorld}=this.input.state,len=Math.hypot(moveX,moveZ),moving=len>.08;if(moving){const d=this.stats.speed*Math.min(dt,.05);this.collision.move(this.object.position,moveX/Math.max(1,len)*d,-moveZ/Math.max(1,len)*d);this.gait+=dt*13*Math.min(1,len);}
  const swing=moving?Math.sin(this.gait):0,blend=Math.min(1,dt*(moving?15:11));
  this.leftLeg.rotation.x=THREE.MathUtils.lerp(this.leftLeg.rotation.x,swing*.72,blend);this.rightLeg.rotation.x=THREE.MathUtils.lerp(this.rightLeg.rotation.x,-swing*.72,blend);
  this.leftArm.rotation.x=THREE.MathUtils.lerp(this.leftArm.rotation.x,-swing*.48-.12,blend);this.rightArm.rotation.x=THREE.MathUtils.lerp(this.rightArm.rotation.x,swing*.22-.18,blend);
  this.torso.rotation.x=THREE.MathUtils.lerp(this.torso.rotation.x,moving?-.07:0,blend);this.torso.rotation.z=THREE.MathUtils.lerp(this.torso.rotation.z,moving?Math.sin(this.gait*.5)*.035:0,blend);
  this.object.position.y=THREE.MathUtils.lerp(this.object.position.y,moving?Math.abs(Math.sin(this.gait*2))*.035:0,blend);this.head.rotation.x=THREE.MathUtils.lerp(this.head.rotation.x,moving?Math.sin(this.gait)*.025:0,blend);
  let faceX=0,faceZ=0;
  if(this.input.state.aiming){faceX=this.input.state.aimDirection.x;faceZ=this.input.state.aimDirection.z;}
  else if(moving){faceX=moveX;faceZ=-moveZ;}
  else if(this.input.state.hasMouseInput){faceX=mouseWorld.x-this.object.position.x;faceZ=mouseWorld.z-this.object.position.z;}
  if(faceX*faceX+faceZ*faceZ>.01)this.object.rotation.y=THREE.MathUtils.lerp(this.object.rotation.y,Math.atan2(faceX,faceZ),Math.min(1,dt*14));
 }
}