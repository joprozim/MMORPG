import * as THREE from "three";
import type { InputManager } from "../core/InputManager";
import type { Player } from "../entities/Player";
import type { DungeonData } from "../world/DungeonGenerator";
import { DungeonCollision } from "../world/DungeonCollision";

type EnemyKind = "bat" | "golem" | "boss";
type AttackKind = "dive" | "slam" | "charge" | "sweep";
type Enemy = {
  root: THREE.Group; hp: number; max: number; speed: number; damage: number;
  kind: EnemyKind; cool: number; bar: THREE.Mesh; alive: boolean;
  windup: number; attackKind: AttackKind; pattern: number;
  telegraph: THREE.Mesh; wander: THREE.Vector3; wanderTimer: number;
};
type Loot = { mesh: THREE.Mesh; kind: "gold" | "potion" | "bow" | "armor"; value: number };
type Rarity = "COMUM" | "INCOMUM" | "RARO" | "ÉPICO" | "LENDÁRIO";
type Item = { name: string; slot: "bow" | "armor"; power: number; desc: string; rarity: Rarity };
type Bolt = { mesh: THREE.Mesh; velocity: THREE.Vector3; life: number; damage: number };
type Effect = { mesh: THREE.Mesh; life: number; maxLife: number; grow: number };

export class ProgressionSystem {
  private enemies: Enemy[] = [];
  private loot: Loot[] = [];
  private bolts: Bolt[] = [];
  private effects: Effect[] = [];
  private collision: DungeonCollision;
  private prev = [false, false, false];
  private cooldown = [0, 0, 0];
  private dodgeCooldown = 0;
  private dodgeTime = 0;
  private dodgeDirection = new THREE.Vector3();
  private previousDash = false;
  private kills = 0;
  private bossDown = false;
  private appliedDifficulty = 1;
  private items: Item[] = [
    { name: "Arco de Aprendiz", slot: "bow", power: 30, desc: "Dano básico: 30", rarity: "COMUM" },
    { name: "Túnica do Viajante", slot: "armor", power: 0, desc: "Proteção básica", rarity: "COMUM" }
  ];
  private bow = 0;
  private armor = 1;
  private potions = 1;
  private panel = document.querySelector<HTMLElement>("#inventory-panel");
  private quest = document.querySelector<HTMLElement>("#quest-panel");
  private msg = document.querySelector<HTMLElement>("#game-message");
  private dodgeFill = document.querySelector<HTMLElement>("#dodge-fill");

  constructor(private scene: THREE.Scene, private input: InputManager, private player: Player, private dungeon: DungeonData) {
    this.collision = new DungeonCollision(dungeon, 1);
    this.spawnSpecialEnemies();
    this.panel?.addEventListener("click", e => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-gear]");
      if (!b) return;
      const i = Number(b.dataset.gear), it = this.items[i];
      if (!it) return;
      if (it.slot === "bow") { this.bow = i; this.player.stats.bowDamage = it.power; }
      else { this.armor = i; this.player.stats.armorDefense = it.power; this.player.setArmorVisual(it.power); }
      this.renderInventory();
      this.say(it.name + " equipado!");
    });
  }

  private pos(x: number, z: number) { return new THREE.Vector3(x - this.dungeon.width / 2, 0, z - this.dungeon.height / 2); }

  private difficulty() {
    return 1 + Math.min(.7, Math.max(0, this.player.stats.level - 1) * .055 + this.kills * .012);
  }

  private spawnSpecialEnemies() {
    this.dungeon.rooms.slice(1, -1).forEach((r, i) => {
      const kind: EnemyKind = i % 3 === 0 ? "golem" : "bat";
      this.makeEnemy(this.pos(r.x + Math.floor(r.w / 2), r.z + Math.floor(r.h / 2)), kind);
    });
    const r = this.dungeon.rooms[this.dungeon.rooms.length - 1];
    if (r) this.makeEnemy(this.pos(r.x + Math.floor(r.w / 2), r.z + Math.floor(r.h / 2)), "boss");
  }

  private makeEnemy(p: THREE.Vector3, kind: EnemyKind) {
    const boss = kind === "boss", size = boss ? 1.1 : kind === "golem" ? .65 : .38;
    const color = boss ? 0xa92f49 : kind === "golem" ? 0x8a7968 : 0x9272c9;
    const root = new THREE.Group();
    const body = new THREE.Mesh(
      boss || kind === "golem" ? new THREE.DodecahedronGeometry(size) : new THREE.SphereGeometry(size, 10, 8),
      new THREE.MeshStandardMaterial({ color, roughness: .72, emissive: boss ? 0x4a0812 : 0, emissiveIntensity: .35 })
    );
    body.position.y = size; body.castShadow = true; root.add(body);
    if (kind === "bat") {
      const wingMat = new THREE.MeshStandardMaterial({ color: 0x55416d });
      for (const s of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(.55, .08, .3), wingMat);
        wing.position.set(s * .4, .35, 0); root.add(wing);
      }
    }
    const max = Math.round((boss ? 520 : kind === "golem" ? 125 : 45) * this.difficulty());
    const width = boss ? 2.2 : .85;
    const bg = new THREE.Mesh(new THREE.BoxGeometry(width, .1, .06), new THREE.MeshBasicMaterial({ color: 0x21191c }));
    bg.position.y = size * 2 + .28;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width - .04, .06, .07), new THREE.MeshBasicMaterial({ color: boss ? 0xffb34c : 0xe05259 }));
    bar.position.set(0, size * 2 + .29, .04);
    const telegraph = new THREE.Mesh(
      new THREE.RingGeometry(.75, .9, 28),
      new THREE.MeshBasicMaterial({ color: boss ? 0xff5b53 : 0xffbd58, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
    );
    telegraph.rotation.x = -Math.PI / 2; telegraph.position.y = .035; telegraph.visible = false;
    root.add(bg, bar, telegraph);
    root.position.copy(p); this.scene.add(root);
    this.enemies.push({
      root, hp: max, max, speed: (boss ? 1.25 : kind === "golem" ? .75 : 2.2) * this.difficulty(),
      damage: (boss ? 18 : kind === "golem" ? 12 : 6) * this.difficulty(),
      cool: 1 + Math.random(), bar, alive: true, kind, windup: 0, attackKind: kind === "bat" ? "dive" : "slam",
      pattern: 0, telegraph, wander: new THREE.Vector3(), wanderTimer: 0
    });
  }

  hitByArrow(position: THREE.Vector3, damage: number): boolean {
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dx = e.root.position.x - position.x, dz = e.root.position.z - position.z;
      const radius = e.kind === "boss" ? 1.25 : e.kind === "golem" ? .82 : .62;
      if (dx * dx + dz * dz < radius * radius && Math.abs((e.root.position.y + (e.kind === "bat" ? .55 : e.kind === "boss" ? 1.1 : .65)) - position.y) < 1.35) {
        this.damageEnemy(e, damage); return true;
      }
    }
    return false;
  }

  update(dt: number) {
    this.cooldown = this.cooldown.map(x => Math.max(0, x - dt));
    this.applyDifficulty();
    this.dodgeCooldown = Math.max(0, this.dodgeCooldown - dt);
    const dash = this.input.state.dashPressed;
    if (dash && !this.previousDash && this.dodgeCooldown <= 0) this.startDodge();
    this.previousDash = dash;
    this.updateDodge(dt);
    [this.input.state.ability1, this.input.state.ability2, this.input.state.ability3].forEach((v, i) => {
      if (v && !this.prev[i]) this.skill(i);
      this.prev[i] = v;
    });
    this.updateEnemies(dt);
    this.updateBolts(dt);
    this.updateEffects(dt);
    this.updateLoot(dt);
    this.renderQuest();
    if (this.panel?.classList.contains("open")) this.renderInventory();
    if (this.dodgeFill) this.dodgeFill.style.width = (100 * (1 - this.dodgeCooldown / 1.15)).toFixed(0) + "%";
  }

  private applyDifficulty() {
    const target = this.difficulty();
    if (target <= this.appliedDifficulty + .005) return;
    const factor = target / this.appliedDifficulty;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.max = Math.round(e.max * factor);
      e.hp = Math.min(e.max, e.hp * factor);
      e.speed *= 1 + (factor - 1) * .35;
      e.damage *= factor;
      this.bar(e);
    }
    this.appliedDifficulty = target;
  }

  private startDodge() {
    const move = new THREE.Vector3(this.input.state.moveX, 0, -this.input.state.moveZ);
    if (move.lengthSq() < .04) move.set(Math.sin(this.player.object.rotation.y), 0, Math.cos(this.player.object.rotation.y));
    this.dodgeDirection.copy(move.normalize());
    this.dodgeTime = .22; this.dodgeCooldown = 1.15; this.player.isInvulnerable = true;
    this.addRing(this.player.object.position, 1.05, 0x7bdcff, .22);
  }

  private updateDodge(dt: number) {
    if (this.dodgeTime <= 0) { this.player.isInvulnerable = false; return; }
    this.dodgeTime = Math.max(0, this.dodgeTime - dt);
    this.collision.move(this.player.object.position, this.dodgeDirection.x * 13 * dt, this.dodgeDirection.z * 13 * dt);
    this.player.isInvulnerable = this.dodgeTime > 0;

  }

  private damagePlayer(base: number, message: string) {
    if (this.player.isInvulnerable) { this.say("Esquiva perfeita!"); return; }
    const block = this.input.state.defending ? .62 : 0;
    const damage = Math.max(1, base * (1 - block) - this.player.stats.armorDefense - this.player.stats.defense * .25);
    this.player.stats.hp = Math.max(0, this.player.stats.hp - damage);
    this.say(message);
  }

  private updateEnemies(dt: number) {
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const toPlayer = this.player.object.position.clone().sub(e.root.position); toPlayer.y = 0;
      const dist = toPlayer.length();
      const dir = dist > .001 ? toPlayer.clone().normalize() : new THREE.Vector3();
      e.root.rotation.y = Math.atan2(dir.x, dir.z);
      e.cool = Math.max(0, e.cool - dt);
      if (e.kind === "bat") {
        const wings = e.root.children.slice(1, 3);
        wings.forEach((w, i) => { w.rotation.z = Math.sin(performance.now() * .018 + i * Math.PI) * .55; });
        e.root.position.y = .55 + Math.sin(performance.now() * .006 + e.root.position.x) * .18;
        if (dist > 1.45 && dist < 9) {
          const tangent = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(Math.sin(performance.now() * .002 + e.root.position.x) * .45);
          this.collision.move(e.root.position, (dir.x + tangent.x) * e.speed * dt, (dir.z + tangent.z) * e.speed * dt);
        } else if (dist >= 9) {
          e.wanderTimer -= dt;
          if (e.wanderTimer <= 0) { e.wanderTimer = 1.5; e.wander.set(Math.random() - .5, 0, Math.random() - .5).normalize(); }
          this.collision.move(e.root.position, e.wander.x * e.speed * .5 * dt, e.wander.z * e.speed * .5 * dt);
        }
      } else {
        e.root.position.y = Math.abs(Math.sin(performance.now() * .004 + e.root.position.x)) * .035;
        if (e.windup <= 0 && dist > (e.kind === "boss" ? 2.1 : 1.45)) {
          this.collision.move(e.root.position, dir.x * e.speed * dt, dir.z * e.speed * dt);
        }
      }

      if (e.windup > 0) {
        e.windup -= dt;
        e.telegraph.visible = true;
        const maxWindup = e.kind === "boss" ? .85 : e.kind === "golem" ? .95 : .42;
        const progress = 1 - Math.max(0, e.windup) / maxWindup;
        const radius = e.attackKind === "slam" ? (e.kind === "boss" ? 3.6 : 2.15) : e.attackKind === "sweep" ? 3.4 : 1.7;
        e.telegraph.scale.setScalar(.75 + progress * radius);
        (e.telegraph.material as THREE.MeshBasicMaterial).opacity = .25 + progress * .55;
        if (e.windup <= 0) this.executeAttack(e, dir, dist);
      } else if (e.cool <= 0 && dist < (e.kind === "boss" ? 5.2 : e.kind === "golem" ? 3.1 : 2.3)) {
        e.cool = e.kind === "boss" ? 2.1 : e.kind === "golem" ? 2.5 : 1.8;
        if (e.kind === "boss") {
          e.attackKind = (["slam", "charge", "sweep"] as AttackKind[])[e.pattern % 3];
          e.pattern++;
          if (e.hp < e.max * .5) e.cool *= .72;
        } else e.attackKind = e.kind === "golem" ? "slam" : "dive";
        e.windup = e.kind === "boss" ? .85 : e.kind === "golem" ? .95 : .42;
        e.telegraph.visible = true; e.telegraph.scale.setScalar(.75);
      }
    }
  }

  private executeAttack(e: Enemy, direction: THREE.Vector3, distance: number) {
    e.telegraph.visible = false;
    (e.telegraph.material as THREE.MeshBasicMaterial).opacity = 0;
    if (e.attackKind === "charge") {
      this.collision.move(e.root.position, direction.x * 2.8, direction.z * 2.8);
      if (e.root.position.distanceTo(this.player.object.position) < 1.9) this.damagePlayer(e.damage * 1.35, "Investida do Guardião! Use a esquiva!");
    } else if (e.attackKind === "sweep") {
      const toPlayer = this.player.object.position.clone().sub(e.root.position).setY(0);
      const facing = new THREE.Vector3(Math.sin(e.root.rotation.y), 0, Math.cos(e.root.rotation.y));
      const inFront = toPlayer.length() < 3.5 && facing.dot(toPlayer.clone().normalize()) > .25;
      if (inFront) this.damagePlayer(e.damage * 1.15, "Golpe amplo do Guardião!");
    } else {
      const radius = e.kind === "boss" ? 3.6 : e.kind === "golem" ? 2.15 : 1.5;
      if (e.root.position.distanceTo(this.player.object.position) < radius) {
        this.damagePlayer(e.damage * (e.kind === "boss" ? 1.25 : 1), e.kind === "boss" ? "Impacto do Guardião! Afaste-se da área marcada!" : e.kind === "golem" ? "O Golem esmagou o chão!" : "Morcego mergulhou sobre você!");
      }
      this.addRing(e.root.position, radius, e.kind === "boss" ? 0xff5b53 : 0xffbd58, .38);
    }
  }

  private damageEnemy(e: Enemy, damage: number) {
    e.hp -= damage; this.bar(e);
    this.addRing(e.root.position, e.kind === "boss" ? 1.5 : .8, 0xffd27a, .16);
    if (e.hp <= 0) this.kill(e);
  }

  private skill(i: number) {
    if (this.cooldown[i] > 0) { this.say("Habilidade recarregando."); return; }
    if (i === 0) {
      const dir = this.input.state.aimDirection.clone().setY(0).normalize();
      if (dir.lengthSq() < .01) dir.set(0, 0, -1);
      for (const spread of [-.16, 0, .16]) {
        const d = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), spread);
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
        mesh.position.copy(this.player.object.position).add(new THREE.Vector3(0, 1, 0)).addScaledVector(d, .8);
        this.scene.add(mesh); this.bolts.push({ mesh, velocity: d.multiplyScalar(13), life: 1.1, damage: this.player.stats.bowDamage * .8 });
      }
      this.cooldown[0] = 7; this.addRing(this.player.object.position, 1.1, 0xffd27a, .22); this.say("Rajada tripla!");
    } else if (i === 1) {
      if (this.potions < 1) { this.say("Sem poções!"); return; }
      this.potions--; this.player.stats.hp = Math.min(this.player.stats.hpMax, this.player.stats.hp + 45);
      this.cooldown[1] = 18; this.addRing(this.player.object.position, 1.6, 0x65e0a5, .55); this.say("Poção: +45 HP.");
    } else {
      let hit = 0;
      for (const e of this.enemies) if (e.alive && e.root.position.distanceTo(this.player.object.position) < 3.7) { this.damageEnemy(e, 65); hit++; }
      this.cooldown[2] = 14; this.addRing(this.player.object.position, 4, 0x9c7bff, .42);
      this.say("Explosão arcana! " + hit + " inimigos atingidos.");
    }
  }

  private updateBolts(dt: number) {
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i], next = b.mesh.position.clone().addScaledVector(b.velocity, dt);
      b.life -= dt;
      if (this.collision.blocksProjectile(b.mesh.position, next)) b.life = 0;
      else {
        b.mesh.position.copy(next);
        const enemy = this.enemies.find(e => e.alive && e.root.position.distanceTo(b.mesh.position) < (e.kind === "boss" ? 1.35 : .85));
        if (enemy) { this.damageEnemy(enemy, b.damage); b.life = 0; }
      }
      if (b.life <= 0) { this.scene.remove(b.mesh); b.mesh.geometry.dispose(); (b.mesh.material as THREE.Material).dispose(); this.bolts.splice(i, 1); }
    }
  }

  private addRing(position: THREE.Vector3, radius: number, color: number, life: number) {
    const mesh = new THREE.Mesh(new THREE.RingGeometry(.72, .9, 28), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.copy(position).setY(.055); mesh.scale.setScalar(.35); this.scene.add(mesh);
    this.effects.push({ mesh, life, maxLife: life, grow: radius / Math.max(.01, life) });
  }

  private updateEffects(dt: number) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i]; fx.life -= dt; fx.mesh.scale.addScalar(fx.grow * dt);
      (fx.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, fx.life / fx.maxLife) * .75;
      if (fx.life <= 0) { this.scene.remove(fx.mesh); fx.mesh.geometry.dispose(); (fx.mesh.material as THREE.Material).dispose(); this.effects.splice(i, 1); }
    }
  }

  private bar(e: Enemy) {
    const ratio = Math.max(.01, e.hp / e.max);
    e.bar.scale.x = ratio; e.bar.position.x = -.4 * (1 - ratio);
  }

  private kill(e: Enemy) {
    if (!e.alive) return;
    e.alive = false; this.scene.remove(e.root); this.kills++;
    this.player.stats.xp += e.kind === "boss" ? 250 : e.kind === "golem" ? 50 : 30;
    const add = (kind: Loot["kind"], value: number, color: number) => {
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(.2), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .4 }));
      mesh.position.copy(e.root.position).setY(.3); this.scene.add(mesh); this.loot.push({ mesh, kind, value });
    };
    add("gold", e.kind === "boss" ? 150 : 25, 0x64d9d0);
    if (e.kind === "boss") { this.bossDown = true; add("bow", 0, 0xf0c76a); add("armor", 0, 0x719acb); this.say("GUARDIÃO DERROTADO! Missão concluída!"); }
    else if (e.kind === "golem" && Math.random() < .12) add(Math.random() < .5 ? "bow" : "armor", 0, 0x9a82c7);
    else if (Math.random() < .25) add("potion", 1, 0xd84b69);
    while (this.player.stats.xp >= this.player.stats.xpNext) {
      this.player.stats.xp -= this.player.stats.xpNext; this.player.stats.level++;
      this.player.stats.xpNext = Math.floor(this.player.stats.xpNext * 1.35);
      this.player.stats.hpMax += 10; this.player.stats.hp = this.player.stats.hpMax;
      this.say("Nível " + this.player.stats.level + "!");
    }
  }

  private rollRarity(): Rarity {
    const roll = Math.random();
    if (roll < .48) return "COMUM";
    if (roll < .76) return "INCOMUM";
    if (roll < .91) return "RARO";
    if (roll < .98) return "ÉPICO";
    return "LENDÁRIO";
  }

  private addGearDrop(slot: "bow" | "armor") {
    const rarity = this.rollRarity();
    const multiplier: Record<Rarity, number> = { COMUM: 1, INCOMUM: 1.1, RARO: 1.25, "ÉPICO": 1.45, "LENDÁRIO": 1.75 };
    const base = slot === "bow" ? 44 : 8;
    const power = Math.round(base * multiplier[rarity]);
    const itemName = slot === "bow" ? "Arco do Caçador" : "Armadura do Guardião";
    const desc = slot === "bow" ? "Dano: " + power : "Redução de dano: " + power;
    this.items.push({ name: itemName + " — " + rarity, slot, power, desc, rarity });
  }

  private updateLoot(dt: number) {
    for (let i = this.loot.length - 1; i >= 0; i--) {
      const l = this.loot[i]; l.mesh.rotation.y += dt * 2; l.mesh.position.y = .3 + Math.sin(performance.now() * .004 + i) * .07;
      if (l.mesh.position.distanceTo(this.player.object.position) < 1.2) {
        if (l.kind === "gold") this.player.stats.gold += l.value;
        if (l.kind === "potion") this.potions++;
        if (l.kind === "bow") this.addGearDrop("bow");
        if (l.kind === "armor") this.addGearDrop("armor");
        this.scene.remove(l.mesh); l.mesh.geometry.dispose(); (l.mesh.material as THREE.Material).dispose(); this.loot.splice(i, 1);
        this.say(l.kind === "gold" ? "+" + l.value + " moedas coletadas!" : "Recompensa coletada! Confira a mochila e a raridade do item.");
      }
    }
  }

  private renderQuest() {
    if (this.quest) this.quest.textContent = this.bossDown ? "MISSÃO CONCLUÍDA · Guardião derrotado" : "MISSÃO: " + Math.min(5, this.kills) + "/5 criaturas · encontre o Guardião";
  }

  private renderInventory() {
    if (!this.panel) return;
    const list = this.items.map((it, i) => {
      const on = it.slot === "bow" ? i === this.bow : i === this.armor;
      return '<div class="inventory-item"><div><strong>' + it.name + '</strong><small><b>' + it.rarity + '</b> · ' + it.desc + '</small></div><button data-gear="' + i + '" ' + (on ? "disabled" : "") + '>' + (on ? "EQUIPADO" : "EQUIPAR") + '</button></div>';
    }).join("");
    const p = this.panel.querySelector(".inventory-list"); if (p) p.innerHTML = list;
    const info = this.panel.querySelector("#inventory-info");
    if (info) info.textContent = "Nível " + this.player.stats.level + " · " + this.player.stats.gold + " moedas · " + this.potions + " poção(ões)";
  }

  private say(t: string) { if (!this.msg) return; this.msg.textContent = t; this.msg.classList.add("visible"); }
}
