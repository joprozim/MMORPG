import * as THREE from "three";

export type InputState = {
  moveX: number; moveZ: number; mouseWorld: THREE.Vector3;
  mouseDownLeft: boolean; mouseDownRight: boolean; wheelDelta: number;
  dashPressed: boolean; ability1: boolean; ability2: boolean; ability3: boolean;
  interactPressed: boolean; inventoryPressed: boolean;
};

export class InputManager {
  readonly state: InputState = {
    moveX: 0, moveZ: 0, mouseWorld: new THREE.Vector3(),
    mouseDownLeft: false, mouseDownRight: false, wheelDelta: 0,
    dashPressed: false, ability1: false, ability2: false, ability3: false,
    interactPressed: false, inventoryPressed: false
  };
  private keys = new Set<string>();
  private mouse = new THREE.Vector2();
  private raycaster = new THREE.Raycaster();
  private wheel = 0;

  constructor(private dom: HTMLElement, private camera: THREE.Camera, private ground: THREE.Plane) {
    dom.addEventListener("pointermove", e => {
      const rect = dom.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });
    dom.addEventListener("pointerdown", e => {
      if (e.button === 0) this.state.mouseDownLeft = true;
      if (e.button === 2) this.state.mouseDownRight = true;
      if (dom instanceof HTMLCanvasElement) dom.setPointerCapture(e.pointerId);
    });
    window.addEventListener("pointerup", e => {
      if (e.button === 0) this.state.mouseDownLeft = false;
      if (e.button === 2) this.state.mouseDownRight = false;
    });
    dom.addEventListener("contextmenu", e => e.preventDefault());
    window.addEventListener("keydown", e => {
      this.keys.add(e.code);
      if (["Space","ShiftLeft","ShiftRight"].includes(e.code)) this.state.dashPressed = true;
      if (e.code === "Digit1") this.state.ability1 = true;
      if (e.code === "Digit2") this.state.ability2 = true;
      if (e.code === "Digit3") this.state.ability3 = true;
      if (e.code === "KeyF" || e.code === "KeyM") this.state.interactPressed = true;
      if (e.code === "KeyI" || e.code === "KeyC" || e.code === "Tab") {
        e.preventDefault(); this.state.inventoryPressed = true;
      }
    });
    window.addEventListener("keyup", e => this.keys.delete(e.code));
    window.addEventListener("blur", () => { this.keys.clear(); this.state.mouseDownLeft = false; this.state.mouseDownRight = false; });
    window.addEventListener("wheel", e => { this.wheel += e.deltaY; }, { passive: true });
  }

  update() {
    const up = this.keys.has("KeyW") || this.keys.has("ArrowUp");
    const down = this.keys.has("KeyS") || this.keys.has("ArrowDown");
    const left = this.keys.has("KeyA") || this.keys.has("ArrowLeft");
    const right = this.keys.has("KeyD") || this.keys.has("ArrowRight");
    this.state.moveX = Number(right) - Number(left);
    this.state.moveZ = Number(up) - Number(down);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.ground, hit)) this.state.mouseWorld.copy(hit);
    this.state.wheelDelta = this.wheel;
    this.wheel = 0;
  }
}