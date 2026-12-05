import * as THREE from "three";
import type { Player } from "../entities/Player";
import type { DungeonData } from "../world/DungeonGenerator";

type ResourceKind = "herb" | "ore" | "wood";
type Node = { mesh: THREE.Group; kind: ResourceKind; collected: boolean };
type DailyState = { date: string; explore: number; gather: number; craft: number; claimed: boolean };
type SaveState = { crystals: number; seals: number; herbs: number; ore: number; wood: number; totalGathered: number; weaponUpgrades: number; armorUpgrades: number; explored: number[]; achievements: string[]; daily: DailyState };

const STORAGE_KEY = "mmorpg-progression-v2";
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-"); };

export class ProgressionRewardsSystem {
  private panel = document.querySelector<HTMLElement>("#progression-panel");
  private message = document.querySelector<HTMLElement>("#game-message");
  private nodes: Node[] = [];
  private state: SaveState = this.load();
  private lastRoom = -1;
  private achievements = [
    { id: "first-room", name: "Primeiros passos", desc: "Descubra sua primeira sala." },
    { id: "explorer-5", name: "Cartógrafo iniciante", desc: "Descubra cinco salas." },
    { id: "gather-10", name: "Coletor dedicado", desc: "Reúna dez recursos." },
    { id: "first-craft", name: "Artesão", desc: "Crie seu primeiro item." },
    { id: "first-upgrade", name: "Mestre da forja", desc: "Melhore um equipamento." },
    { id: "level-5", name: "Aventureiro experiente", desc: "Alcance o nível 5." }
  ];

  constructor(private scene: THREE.Scene, private player: Player, private dungeon: DungeonData) {
    this.resetDailyIfNeeded();
    // Cada masmorra gerada é uma nova expedição; a lista de salas visitadas vale para esta expedição.
    this.state.explored = [];
    this.save();
    this.spawnResources();
    document.querySelector("#progression-open")?.addEventListener("click", () => { this.render(); this.panel?.classList.add("open"); });
    document.querySelector("#progression-close")?.addEventListener("click", () => this.panel?.classList.remove("open"));
    this.panel?.addEventListener("click", e => {
      const target = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-progression-action]");
      if (!target) return;
      const action = target.dataset.progressionAction;
      if (action === "potion") this.craftPotion();
      if (action === "elixir") this.craftElixir();
      if (action === "repair") this.craftRepairKit();
      if (action === "tonic") this.craftHunterTonic();
      if (action === "weapon") this.upgrade("weapon");
      if (action === "armor") this.upgrade("armor");
      this.render();
    });
    this.checkAchievements();
    this.render();
  }

  private freshDaily(): DailyState { return { date: today(), explore: 0, gather: 0, craft: 0, claimed: false }; }
  private load(): SaveState {
    const base: SaveState = { crystals: 0, seals: 0, herbs: 0, ore: 0, wood: 0, totalGathered: 0, weaponUpgrades: 0, armorUpgrades: 0, explored: [], achievements: [], daily: this.freshDaily() };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!raw || typeof raw !== "object") return base;
      return {
        ...base, ...raw,
        crystals: Math.max(0, Number(raw.crystals) || 0), seals: Math.max(0, Number(raw.seals) || 0),
        herbs: Math.max(0, Number(raw.herbs) || 0), ore: Math.max(0, Number(raw.ore) || 0), wood: Math.max(0, Number(raw.wood) || 0),
        totalGathered: Math.max(0, Number.isFinite(Number(raw.totalGathered)) ? Number(raw.totalGathered) : (Number(raw.herbs) || 0) + (Number(raw.ore) || 0) + (Number(raw.wood) || 0)),
        weaponUpgrades: Math.max(0, Number(raw.weaponUpgrades) || 0), armorUpgrades: Math.max(0, Number(raw.armorUpgrades) || 0),
        explored: Array.isArray(raw.explored) ? raw.explored.filter((n: unknown) => Number.isInteger(n)) : [],
        achievements: Array.isArray(raw.achievements) ? raw.achievements.filter((n: unknown) => typeof n === "string") : [],
        daily: raw.daily && raw.daily.date === today() ? { ...this.freshDaily(), ...raw.daily } : this.freshDaily()
      };
    } catch { return base; }
  }
  private save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch { this.say("Não foi possível salvar a progressão neste navegador."); } }
  private resetDailyIfNeeded() { if (this.state.daily.date !== today()) this.state.daily = this.freshDaily(); }

  private spawnResources() {
    const colors: Record<ResourceKind, number> = { herb: 0x73c77a, ore: 0x8aa9c4, wood: 0xb98250 };
    this.dungeon.rooms.slice(2, -1).forEach((room, i) => {
      const kind: ResourceKind = (["herb", "ore", "wood"] as ResourceKind[])[i % 3];
      const group = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: colors[kind], emissive: colors[kind], emissiveIntensity: .18, roughness: .72 });
      for (let n = 0; n < (kind === "herb" ? 3 : 2); n++) {
        const shape = kind === "ore" ? new THREE.DodecahedronGeometry(.17 + n * .025) : kind === "wood" ? new THREE.CylinderGeometry(.08, .12, .42, 6) : new THREE.ConeGeometry(.11, .32, 5);
        const mesh = new THREE.Mesh(shape, mat);
        mesh.position.set((n - .5) * .22, kind === "wood" ? .2 : .16, n % 2 ? .12 : -.12);
        mesh.rotation.z = kind === "herb" ? (n - 1) * .35 : 0;
        mesh.castShadow = true; group.add(mesh);
      }
      group.position.set(room.x + room.w / 2 - this.dungeon.width / 2 + (i % 2 ? 1 : -1), 0, room.z + room.h / 2 - this.dungeon.height / 2);
      this.scene.add(group); this.nodes.push({ mesh: group, kind, collected: false });
    });
  }

  update(_dt: number) {
    this.resetDailyIfNeeded();
    const p = this.player.object.position;
    const roomIndex = this.dungeon.rooms.findIndex(r => p.x + this.dungeon.width / 2 >= r.x && p.x + this.dungeon.width / 2 < r.x + r.w && p.z + this.dungeon.height / 2 >= r.z && p.z + this.dungeon.height / 2 < r.z + r.h);
    if (roomIndex >= 0 && roomIndex !== this.lastRoom && !this.state.explored.includes(roomIndex)) {
      this.lastRoom = roomIndex; this.state.explored.push(roomIndex); this.state.crystals += 2; this.state.daily.explore = Math.min(3, this.state.daily.explore + 1);
      this.grantXp(18); this.say("Nova área descoberta! +18 XP · +2 cristais.");
      this.checkDaily(); this.checkAchievements(); this.save();
    } else if (roomIndex >= 0) this.lastRoom = roomIndex;
    for (const node of this.nodes) {
      if (node.collected) continue;
      node.mesh.rotation.y += .012;
      if (node.mesh.position.distanceTo(p) < 1.25) {
        node.collected = true; this.scene.remove(node.mesh); node.mesh.traverse(o => { const mesh = o as THREE.Mesh; mesh.geometry?.dispose(); if (Array.isArray(mesh.material)) mesh.material.forEach(material => material.dispose()); else mesh.material?.dispose(); });
        if (node.kind === "herb") this.state.herbs += 1;
        if (node.kind === "ore") this.state.ore += 1;
        if (node.kind === "wood") this.state.wood += 1;
        this.state.totalGathered += 1;
        this.state.daily.gather = Math.min(3, this.state.daily.gather + 1);
        this.grantXp(5); this.say("Recurso coletado: " + this.resourceName(node.kind) + " · +5 XP.");
        this.checkDaily(); this.checkAchievements(); this.save();
      }
    }
    if (this.player.stats.level >= 5) this.unlock("level-5");
  }

  private resourceName(kind: ResourceKind) { return kind === "herb" ? "Erva" : kind === "ore" ? "Minério" : "Madeira"; }
  private grantXp(amount: number) {
    this.player.stats.xp += amount;
    while (this.player.stats.xp >= this.player.stats.xpNext) {
      this.player.stats.xp -= this.player.stats.xpNext; this.player.stats.level++;
      this.player.stats.xpNext = Math.floor(this.player.stats.xpNext * 1.35);
      this.player.stats.hpMax += 10; this.player.stats.hp = this.player.stats.hpMax;
      this.say("Nível " + this.player.stats.level + "! Você ganhou um ponto de habilidade.");
    }
  }
  private unlock(id: string) {
    if (this.state.achievements.includes(id)) return;
    this.state.achievements.push(id);
    const item = this.achievements.find(a => a.id === id);
    this.say("Conquista desbloqueada: " + (item?.name || id) + "!");
    this.save();
  }
  private checkAchievements() {
    if (this.state.explored.length >= 1) this.unlock("first-room");
    if (this.state.explored.length >= 5) this.unlock("explorer-5");
    if (this.state.totalGathered >= 10) this.unlock("gather-10");
    if (this.player.stats.level >= 5) this.unlock("level-5");
  }
  private checkDaily() {
    const d = this.state.daily;
    if (!d.claimed && d.explore >= 3 && d.gather >= 3 && d.craft >= 1) {
      d.claimed = true; this.state.seals += 3; this.state.crystals += 8; this.player.stats.gold += 60;
      this.say("Contrato diário concluído! +60 ouro · +8 cristais · +3 insígnias.");
    }
  }
  private finishCraft(message: string, xp: number) {
    this.state.daily.craft = Math.min(1, this.state.daily.craft + 1);
    this.unlock("first-craft"); this.grantXp(xp); this.checkDaily(); this.save(); this.say(message);
  }
  private craftPotion() {
    if (this.state.herbs < 2 || this.state.ore < 1) { this.say("Faltam materiais: 2 ervas e 1 minério."); return; }
    this.state.herbs -= 2; this.state.ore -= 1;
    this.player.stats.hp = Math.min(this.player.stats.hpMax, this.player.stats.hp + 35);
    this.finishCraft("Poção simples preparada e utilizada: até +35 HP · +12 XP.", 12);
  }
  private craftElixir() {
    if (this.state.herbs < 4 || this.state.ore < 2 || this.state.wood < 1 || this.state.crystals < 2) { this.say("Elixir exige 4 ervas, 2 minérios, 1 madeira e 2 cristais."); return; }
    this.state.herbs -= 4; this.state.ore -= 2; this.state.wood -= 1; this.state.crystals -= 2;
    this.player.stats.hp = Math.min(this.player.stats.hpMax, this.player.stats.hp + 75);
    this.finishCraft("Elixir revigorante preparado e utilizado: até +75 HP · +20 XP.", 20);
  }
  private craftRepairKit() {
    if (this.state.ore < 3 || this.state.wood < 4 || this.state.seals < 2) { this.say("Kit de reparo exige 3 minérios, 4 madeiras e 2 insígnias."); return; }
    this.state.ore -= 3; this.state.wood -= 4; this.state.seals -= 2;
    this.player.stats.armorDefense += 1; this.player.setArmorVisual(this.player.stats.armorDefense);
    this.finishCraft("Kit de reforço aplicado: +1 defesa nesta sessão · +25 XP.", 25);
  }
  private craftHunterTonic() {
    if (this.state.herbs < 3 || this.state.wood < 3 || this.state.seals < 2 || this.state.crystals < 3) { this.say("Tônico do arqueiro exige 3 ervas, 3 madeiras, 2 insígnias e 3 cristais."); return; }
    this.state.herbs -= 3; this.state.wood -= 3; this.state.seals -= 2; this.state.crystals -= 3;
    this.player.stats.bowDamage += 2;
    this.finishCraft("Tônico de precisão utilizado: +2 dano do arco nesta sessão · +25 XP.", 25);
  }
  private upgrade(kind: "weapon" | "armor") {
    if (this.state.ore < 2 || this.state.crystals < 3 || this.player.stats.gold < 50) { this.say("Melhoria exige 2 minérios, 3 cristais e 50 moedas."); return; }
    this.state.ore -= 2; this.state.crystals -= 3; this.player.stats.gold -= 50;
    if (kind === "weapon") { this.state.weaponUpgrades++; this.player.stats.bowDamage += 4; }
    else { this.state.armorUpgrades++; this.player.stats.armorDefense += 2; this.player.setArmorVisual(this.player.stats.armorDefense); }
    this.unlock("first-upgrade"); this.grantXp(20); this.save();
    this.say((kind === "weapon" ? "Arma" : "Armadura") + " aprimorada! +20 XP.");
  }
  private render() {
    if (!this.panel) return;
    const d = this.state.daily;
    const ach = this.achievements.map(a => '<li class="' + (this.state.achievements.includes(a.id) ? "unlocked" : "") + '"><strong>' + a.name + '</strong><small>' + a.desc + '</small><span>' + (this.state.achievements.includes(a.id) ? "CONCLUÍDA" : "BLOQUEADA") + '</span></li>').join("");
    this.panel.innerHTML = '<div class="progression-head"><div><strong>JORNADA DO AVENTUREIRO</strong><small>Explore, reúna materiais e evolua por vários caminhos.</small></div><button id="progression-close" type="button">FECHAR</button></div>' +
      '<div class="progression-currencies"><span>🪙 ' + this.player.stats.gold + ' ouro</span><span>💎 ' + this.state.crystals + ' cristais</span><span>🏅 ' + this.state.seals + ' insígnias</span></div>' +
      '<div class="progression-columns"><section><h3>CONTRATOS DIÁRIOS</h3><p>Explorar salas <b>' + d.explore + '/3</b></p><p>Coletar recursos <b>' + d.gather + '/3</b></p><p>Fabricar um item <b>' + d.craft + '/1</b></p><small>' + (d.claimed ? "Recompensa diária resgatada." : "Complete as três atividades para receber 60 ouro, 8 cristais e 3 insígnias.") + '</small></section>' +
      '<section><h3>OFÍCIOS E FABRICAÇÃO</h3><p>Ervas: ' + this.state.herbs + ' · Minério: ' + this.state.ore + ' · Madeira: ' + this.state.wood + '</p><p>Total histórico coletado: ' + this.state.totalGathered + '</p>' +
      '<button data-progression-action="potion" type="button">POÇÃO SIMPLES · 2 ervas + 1 minério · cura 35</button>' +
      '<button data-progression-action="elixir" type="button">ELIXIR REVIGORANTE · 4 ervas + 2 minérios + 1 madeira + 2 cristais · cura 75</button>' +
      '<button data-progression-action="repair" type="button">KIT DE REFORÇO · 3 minérios + 4 madeiras + 2 insígnias · +1 defesa</button>' +
      '<button data-progression-action="tonic" type="button">TÔNICO DO ARQUEIRO · 3 ervas + 3 madeiras + 2 insígnias + 3 cristais · +2 dano</button>' +
      '<h3>APRIMORAMENTO</h3><p>Melhorias de arma: +' + this.state.weaponUpgrades + ' · melhorias de armadura: +' + this.state.armorUpgrades + '</p><small>A raridade dos itens equipáveis é definida aleatoriamente quando equipamentos especiais são encontrados; aprimorar aumenta atributos, não altera a raridade.</small>' +
      '<button data-progression-action="weapon" type="button">MELHORAR ARMA · 2 minérios + 3 cristais + 50 ouro</button>' +
      '<button data-progression-action="armor" type="button">MELHORAR ARMADURA · 2 minérios + 3 cristais + 50 ouro</button></section></div>' +
      '<section class="progression-achievements"><h3>CONQUISTAS (' + this.state.achievements.length + '/' + this.achievements.length + ')</h3><ul>' + ach + '</ul></section>' +
      '<small class="progression-note">Progresso salvo localmente neste navegador. Ainda não é sincronizado entre dispositivos ou jogadores.</small>';
    this.panel.querySelector("#progression-close")?.addEventListener("click", () => this.panel?.classList.remove("open"));
  }
  private say(text: string) { if (this.message) { this.message.textContent = text; this.message.classList.add("visible"); } }
}
