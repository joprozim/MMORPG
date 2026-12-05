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
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 180);
    this.scene.background = new THREE.Color(0x111923);
    this.scene.fog = new THREE.FogExp2(0x111923, 0.014);
    this.scene.add(new THREE.HemisphereLight(0xc6d8e8, 0x25212a, 1.35));
    const moon = new THREE.DirectionalLight(0xc9ddf5, 2.35);
    moon.position.set(16, 30, 10); moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024);
    moon.shadow.camera.left = -38; moon.shadow.camera.right = 38;
    moon.shadow.camera.top = 38; moon.shadow.camera.bottom = -38;
    moon.shadow.bias = -0.00025; this.scene.add(moon);
    const fill = new THREE.DirectionalLight(0x668da5, 0.55);
    fill.position.set(-18, 12, -16); this.scene.add(fill);
    window.addEventListener("resize", this.resizeHandler);
  }
  private resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
  setQuality(quality: "low" | "medium" | "high", shadows: boolean) {\n    const cap = quality === "low" ? 0.7 : quality === "medium" ? 1 : 1.5;\n    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));\n    this.renderer.shadowMap.enabled = shadows && quality !== "low";\n    this.renderer.shadowMap.needsUpdate = true;\n    this.renderer.setSize(window.innerWidth, window.innerHeight);\n  }\n  start(init: () => void) {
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