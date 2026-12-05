import * as THREE from "three";
import "./style.css";
import { GameEngine } from "./core/GameEngine";
import { InputManager } from "./core/InputManager";
import { DungeonGenerator } from "./world/DungeonGenerator";
import { ChunkBuilder } from "./world/ChunkBuilder";
import { Player } from "./entities/Player";
import { GameplaySystem } from "./systems/GameplaySystem";
import { ProgressionSystem } from "./systems/ProgressionSystem";
import { DungeonGateSystem } from "./systems/DungeonGateSystem";

const canvas = document.querySelector<HTMLCanvasElement>("#app");
if (!canvas) throw new Error("Canvas #app não encontrado.");
const engine = new GameEngine(canvas);
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
engine.input = new InputManager(canvas, engine.camera, ground);
const dungeon = new DungeonGenerator().generate({ width: 72, height: 72, roomCount: 16 });
new ChunkBuilder(engine.scene).build(dungeon, 1);
const player = new Player(engine.input, dungeon, 1);
engine.scene.add(player.object);
player.setPosition(dungeon.spawn.x - dungeon.width / 2, dungeon.spawn.z - dungeon.height / 2);
const progression = new ProgressionSystem(engine.scene, engine.input, player, dungeon);
const gameplay = new GameplaySystem(engine.scene, engine.input, player, dungeon, (position, damage) => progression.hitByArrow(position, damage));
const gateSystem = new DungeonGateSystem(engine.scene, engine.input, player, dungeon);
const healthFill = document.querySelector<HTMLDivElement>("#health-fill");
const healthLabel = document.querySelector<HTMLDivElement>("#health-label");
const gameOver = document.querySelector<HTMLElement>("#game-over");
document.querySelector<HTMLButtonElement>("#restart-game")?.addEventListener("click", () => window.location.reload());
let defeated = false;
const cameraOffset = new THREE.Vector3(10.5, 13.5, 10.5);
engine.camera.position.copy(player.object.position).add(cameraOffset);
engine.camera.lookAt(player.object.position);
engine.updatables.push({
  update(dt) {
    if (defeated) return;
    player.update(dt);
    gateSystem.update(dt);
    gameplay.update(dt);
    progression.update(dt);
    if (engine.input.state.wheelDelta) {
      cameraOffset.y = THREE.MathUtils.clamp(cameraOffset.y + Math.sign(engine.input.state.wheelDelta) * 0.9, 8, 22);
      cameraOffset.x = THREE.MathUtils.clamp(cameraOffset.x + Math.sign(engine.input.state.wheelDelta) * 0.75, 7, 17);
      cameraOffset.z = cameraOffset.x;
    }
    const target = player.object.position.clone().add(cameraOffset);
    engine.camera.position.lerp(target, Math.min(1, dt * 5));
    engine.camera.lookAt(player.object.position.x, 0.72, player.object.position.z);
    if (healthFill) healthFill.style.width = ((player.stats.hp / player.stats.hpMax) * 100) + "%";
    if (healthLabel) healthLabel.textContent = player.stats.hp + " / " + player.stats.hpMax + " HP";
    if (player.stats.hp <= 0) {
      player.stats.hp = 0;
      defeated = true;
      gameOver?.classList.add("visible");
    }
  }
});
engine.start(() => {});
