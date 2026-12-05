import * as THREE from "three";

export type InputState = {
  moveX: number; moveZ: number; mouseWorld: THREE.Vector3; hasMouseInput: boolean;
  mouseDownLeft: boolean; mouseDownRight: boolean; wheelDelta: number;
  dashPressed: boolean; ability1: boolean; ability2: boolean; ability3: boolean;
  interactPressed: boolean; inventoryPressed: boolean; defending: boolean;
  aiming: boolean; attackReleased: boolean; aimDirection: THREE.Vector3;
};

export class InputManager {
  readonly state: InputState = {
    moveX: 0, moveZ: 0, mouseWorld: new THREE.Vector3(), hasMouseInput: false,
    mouseDownLeft: false, mouseDownRight: false, wheelDelta: 0,
    dashPressed: false, ability1: false, ability2: false, ability3: false,
    interactPressed: false, inventoryPressed: false, defending: false,
    aiming: false, attackReleased: false, aimDirection: new THREE.Vector3(0, 0, -1)
  };
  private keys = new Set<string>();
  private mouse = new THREE.Vector2();
  private raycaster = new THREE.Raycaster();
  private wheel = 0;
  private touchMove = new THREE.Vector2();
  private aimStart = new THREE.Vector2();
  private aimPointerId: number | null = null;
  private aimDrag = new THREE.Vector2();
  private hitPoint = new THREE.Vector3();
  private cameraRight = new THREE.Vector3();
  private cameraForward = new THREE.Vector3();

  constructor(private dom: HTMLElement, private camera: THREE.Camera, private ground: THREE.Plane) {
    dom.addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      this.state.hasMouseInput = true;
      const rect = dom.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });
    dom.addEventListener("pointerdown", e => {
      if (e.pointerType === "touch") return;
      if (e.button === 0) this.state.mouseDownLeft = true;
      if (e.button === 2) this.state.mouseDownRight = true;
      if (dom instanceof HTMLCanvasElement) dom.setPointerCapture(e.pointerId);
    });
    window.addEventListener("pointerup", e => {
      if (e.pointerType === "touch") return;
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
      if (e.code === "KeyQ") this.state.defending = true;
      if (e.code === "KeyI" || e.code === "KeyC" || e.code === "Tab") {
        e.preventDefault(); this.state.inventoryPressed = true;
      }
    });
    window.addEventListener("keyup", e => { this.keys.delete(e.code); if (e.code === "KeyQ") this.state.defending = false; if (["Space","ShiftLeft","ShiftRight"].includes(e.code)) this.state.dashPressed = false; });
    window.addEventListener("blur", () => {
      this.keys.clear();
      this.touchMove.set(0, 0);
      this.wheel = 0;
      this.state.mouseDownLeft = false;
      this.state.mouseDownRight = false;
      this.state.dashPressed = false;
      this.state.ability1 = false;
      this.state.ability2 = false;
      this.state.ability3 = false;
      this.state.interactPressed = false;
      this.state.inventoryPressed = false;
      this.state.defending = false;
      this.state.attackReleased = false;
      this.state.aiming = false;
      this.aimPointerId = null;
      document.querySelector<HTMLElement>("#move-knob")?.style.setProperty("transform", "translate(-50%, -50%)");
      document.querySelector<HTMLElement>("#touch-attack")?.classList.remove("aiming");
    });
    window.addEventListener("wheel", e => { this.wheel += e.deltaY; }, { passive: true });
    this.bindTouchControls();
  }

  private bindTouchControls() {
    const stick = document.querySelector<HTMLElement>("#move-stick");
    const knob = document.querySelector<HTMLElement>("#move-knob");
    if (stick && knob) {
      let pointerId: number | null = null;
      const radius = 40;
      const reset = () => {
        pointerId = null;
        this.touchMove.set(0, 0);
        knob.style.transform = "translate(-50%, -50%)";
      };
      stick.addEventListener("pointerdown", e => {
        e.preventDefault();
        if (pointerId !== null) return;
        pointerId = e.pointerId;
        stick.setPointerCapture(pointerId);
        this.updateStick(e, stick, knob, radius);
      });
      stick.addEventListener("pointermove", e => {
        if (e.pointerId === pointerId) this.updateStick(e, stick, knob, radius);
      });
      stick.addEventListener("pointerup", e => { if (e.pointerId === pointerId) reset(); });
      stick.addEventListener("pointercancel", reset);
    }

    const bindHold = (selector: string, action: "attack" | "dash" | "ability1" | "ability2" | "ability3") => {
      const button = document.querySelector<HTMLElement>(selector);
      if (!button) return;
      const set = (active: boolean) => {
        if (action === "attack") this.state.mouseDownLeft = active;
        else if (action === "dash") this.state.dashPressed = active;
        else this.state[action] = active;
      };
      button.addEventListener("pointerdown", e => { e.preventDefault(); button.setPointerCapture(e.pointerId); set(true); });
      const release = () => set(false);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
    };
    const attack = document.querySelector<HTMLElement>("#touch-attack");
    if (attack) {
      const releaseAim = () => {
        if (this.aimPointerId === null) return;
        this.aimPointerId = null;
        this.state.aiming = false;
        this.state.mouseDownLeft = false;
        this.state.attackReleased = true;
        attack.classList.remove("aiming");
      };
      attack.addEventListener("pointerdown", e => {
        e.preventDefault();
        if (this.aimPointerId !== null) return;
        this.aimPointerId = e.pointerId;
        this.aimStart.set(e.clientX, e.clientY);
        this.aimDrag.set(0, 0);
        this.state.aiming = true;
        this.state.mouseDownLeft = true;
        attack.setPointerCapture(e.pointerId);
        attack.classList.add("aiming");
      });
      attack.addEventListener("pointermove", e => {
        if (e.pointerId !== this.aimPointerId) return;
        this.aimDrag.set(e.clientX - this.aimStart.x, e.clientY - this.aimStart.y);
      });
      attack.addEventListener("pointerup", e => { if (e.pointerId === this.aimPointerId) releaseAim(); });
      attack.addEventListener("pointercancel", releaseAim);
      attack.addEventListener("lostpointercapture", releaseAim);
    }
    bindHold("#touch-dash", "dash");
    bindHold("#touch-skill-1", "ability1");
    bindHold("#touch-skill-2", "ability2");
    bindHold("#touch-skill-3", "ability3");
    const defense = document.querySelector<HTMLElement>("#touch-defense");
    defense?.addEventListener("pointerdown", e => { e.preventDefault(); defense.setPointerCapture(e.pointerId); this.state.defending = true; });
    const releaseDefense = () => { this.state.defending = false; };
    defense?.addEventListener("pointerup", releaseDefense);
    defense?.addEventListener("pointercancel", releaseDefense);
    defense?.addEventListener("lostpointercapture", releaseDefense);

    const interact = document.querySelector<HTMLElement>("#touch-interact");
    interact?.addEventListener("pointerdown", e => { e.preventDefault(); this.state.interactPressed = true; });
    const inventory = document.querySelector<HTMLElement>("#touch-inventory");
    inventory?.addEventListener("pointerdown", e => { e.preventDefault(); this.state.inventoryPressed = true; });
  }

  private updateStick(e: PointerEvent, stick: HTMLElement, knob: HTMLElement, radius: number) {
    const rect = stick.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy);
    const scale = distance > radius ? radius / distance : 1;
    const x = dx * scale, y = dy * scale;
    this.touchMove.set(x / radius, -y / radius);
    knob.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
  }

  update() {
    const up = this.keys.has("KeyW") || this.keys.has("ArrowUp");
    const down = this.keys.has("KeyS") || this.keys.has("ArrowDown");
    const left = this.keys.has("KeyA") || this.keys.has("ArrowLeft");
    const right = this.keys.has("KeyD") || this.keys.has("ArrowRight");
    this.state.moveX = THREE.MathUtils.clamp(Number(right) - Number(left) + this.touchMove.x, -1, 1);
    this.state.moveZ = THREE.MathUtils.clamp(Number(up) - Number(down) + this.touchMove.y, -1, 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    if (this.raycaster.ray.intersectPlane(this.ground, this.hitPoint)) this.state.mouseWorld.copy(this.hitPoint);
    if (this.state.aiming && this.aimDrag.length() > 12) {
      this.cameraRight.set(1, 0, 0).applyQuaternion(this.camera.quaternion);
      this.cameraRight.y = 0;
      this.cameraRight.normalize();
      this.camera.getWorldDirection(this.cameraForward);
      this.cameraForward.y = 0;
      this.cameraForward.normalize();
      this.state.aimDirection.copy(this.cameraRight).multiplyScalar(this.aimDrag.x)
        .addScaledVector(this.cameraForward, -this.aimDrag.y).normalize();
    }
    this.state.wheelDelta = this.wheel;
    this.wheel = 0;
  }
}
