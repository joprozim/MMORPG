import * as THREE from "three";
import "./style.css";
import { GameEngine } from "./core/GameEngine";
import { InputManager } from "./core/InputManager";
import { DungeonGenerator } from "./world/DungeonGenerator";
import { ChunkBuilder } from "./world/ChunkBuilder";
import { Player } from "./entities/Player";

const canvas = document.querySelector<HTMLCanvasElement>("#app");
if (!canvas) throw new Error("Canvas #app não encontrado.");

const engine = new GameEngine(canvas);
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
engine.input = new InputManager(canvas, engine.camera, ground);

const dungeon = new DungeonGenerator().generate({ width: 46, height: 46, roomCount: 10 });
new ChunkBuilder(engine.scene).build(dungeon, 1);

const player = new Player(engine.input, dungeon, 1);
engine.scene.add(player.object);
player.setPosition(dungeon.spawn.x - dungeon.width / 2, dungeon.spawn.z - dungeon.height / 2);

const healthFill = document.querySelector<HTMLDivElement>("#health-fill");
const healthLabel = document.querySelector<HTMLDivElement>("#health-label");
const cameraOffset = new THREE.Vector3(15, 19, 15);
engine.camera.position.copy(player.object.position).add(cameraOffset);
engine.camera.lookAt(player.object.position);

engine.updatables.push({
  update(dt) {
    player.update(dt);
    if (engine.input.state.wheelDelta) {
      cameraOffset.y = THREE.MathUtils.clamp(cameraOffset.y + Math.sign(engine.input.state.wheelDelta) * 1.2, 11, 30);
      cameraOffset.x = THREE.MathUtils.clamp(cameraOffset.x + Math.sign(engine.input.state.wheelDelta) * 0.9, 9, 23);
      cameraOffset.z = cameraOffset.x;
    }
    const target = player.object.position.clone().add(cameraOffset);
    engine.camera.position.lerp(target, Math.min(1, dt * 5));
    engine.camera.lookAt(player.object.position.x, 0.7, player.object.position.z);
    if (healthFill) healthFill.style.width = `${(player.stats.hp / player.stats.hpMax) * 100}%`;
    if (healthLabel) healthLabel.textContent = `${player.stats.hp} / ${player.stats.hpMax} HP`;
  }
});

engine.start(() => {
  const ambientFloor = new THREE.GridHelper(50, 50, 0x344b45, 0x344b45);
  ambientFloor.position.y = -0.2;
  engine.scene.add(ambientFloor);
});
