import * as THREE from "three";
import { EventBus } from "./EventBus";
import { InputManager } from "./InputManager";

export class GameEngine {
  readonly scene = new THREE.Scene();
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly eventBus = new EventBus();
  input!: InputManager;
  updatables: { update(dt: number): void }[] = [];
  private clock = new THREE.Clock();
  private frame = 0;
  private resizeHandler = () => this.resize();

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 250);
    this.scene.background = new THREE.Color(0x82949a);
    this.scene.fog = new THREE.FogExp2(0x82949a, 0.018);
    this.scene.add(new THREE.HemisphereLight(0xdcecff, 0x273329, 1.5));
    const sun = new THREE.DirectionalLight(0xffe2b5, 2.1);
    sun.position.set(18, 32, 12); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -45; sun.shadow.camera.right = 45;
    sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45;
    this.scene.add(sun);
    window.addEventListener("resize", this.resizeHandler);
  }

  private resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  start(init: () => void) {
    init();
    const loop = () => {
      this.frame = requestAnimationFrame(loop);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.input?.update();
      for (const item of this.updatables) item.update(dt);
      this.renderer.render(this.scene, this.camera);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    window.removeEventListener("resize", this.resizeHandler);
    this.renderer.dispose();
  }
}