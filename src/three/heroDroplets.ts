/**
 * Gotas d'água 3D sobre o vídeo aéreo real do hotel.
 * O vídeo vira textura de um plano de fundo; as gotas usam material físico com transmissão (IOR da água, 1,33)
 * e refratam de verdade a imagem que está atrás delas. Reagem ao cursor e sobem conforme a rolagem.
 */
import {
  Clock,
  Color,
  DirectionalLight,
  EquirectangularReflectionMapping,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  NoToneMapping,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  VideoTexture,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type HeroDroplets = {
  dispose(): void;
  /** Cursor normalizado, -1..1 em cada eixo. */
  setPointer(x: number, y: number): void;
  /** Progresso de rolagem do hero, 0..1. */
  setScroll(p: number): void;
};

type Drop = { x: number; y: number; z: number; r: number };

const WIDE: Drop[] = [
  { x: 3.1, y: 1.1, z: 1.6, r: 0.52 },
  { x: 1.5, y: -0.6, z: 2.8, r: 0.26 },
  { x: 4.25, y: -1.35, z: 0.4, r: 0.62 },
  { x: -0.4, y: 2.15, z: -0.6, r: 0.2 },
  { x: 2.5, y: 2.55, z: -1.3, r: 0.3 },
  { x: 5.6, y: 2.2, z: 2.1, r: 0.17 },
];
const COMPACT: Drop[] = [
  { x: 0.85, y: 2.0, z: 1.0, r: 0.36 },
  { x: -0.95, y: 2.7, z: -0.2, r: 0.18 },
  { x: 1.25, y: 0.75, z: 2.6, r: 0.15 },
];

const BACKDROP_Z = -4;
const CAMERA_Z = 10;
const FOV = 35;

export function mountHeroDroplets(
  canvas: HTMLCanvasElement,
  source: HTMLVideoElement | HTMLImageElement,
  opts: { compact: boolean; envUrl: string; onFail?: () => void },
): HeroDroplets {
  let disposed = false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.compact ? 1.5 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  // Sem tone mapping: a luz que atravessa a gota tem a mesma cor do vídeo ao fundo.
  renderer.toneMapping = NoToneMapping;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA_Z);

  const pmrem = new PMREMGenerator(renderer);
  let env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  // Reflexos com a própria paisagem do hotel (pôster do vídeo como ambiente equirretangular).
  new TextureLoader().load(opts.envUrl, (equirect) => {
    if (disposed) return equirect.dispose();
    equirect.mapping = EquirectangularReflectionMapping;
    equirect.colorSpace = SRGBColorSpace;
    const next = pmrem.fromEquirectangular(equirect).texture;
    equirect.dispose();
    env.dispose();
    env = next;
    scene.environment = env;
  });

  const isVideo = source instanceof HTMLVideoElement;
  const texture: Texture = isVideo ? new VideoTexture(source) : new Texture(source);
  texture.colorSpace = SRGBColorSpace;
  if (!isVideo) texture.needsUpdate = true;
  const mediaSize = new Vector2(
    isVideo ? source.videoWidth || 1280 : source.naturalWidth || 1280,
    isVideo ? source.videoHeight || 720 : source.naturalHeight || 720,
  );

  // Fundo: o próprio vídeo, sem tone mapping para manter as cores idênticas às do <video>.
  const backdrop = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: texture, toneMapped: false }));
  backdrop.position.z = BACKDROP_Z;
  scene.add(backdrop);

  const sun = new DirectionalLight(new Color('#fff6e0'), 2.4);
  sun.position.set(6, 7, 9);
  scene.add(sun);

  const geometry = new SphereGeometry(1, opts.compact ? 64 : 96, opts.compact ? 64 : 96);
  const material = new MeshPhysicalMaterial({
    color: '#ffffff',
    transmission: 1,
    thickness: 2.2,
    ior: 1.33,
    roughness: 0,
    metalness: 0,
    clearcoat: 0.6,
    clearcoatRoughness: 0,
    envMapIntensity: 0.9,
    specularIntensity: 1,
    dispersion: 0.15,
  });
  // Ondulação líquida suave nos vértices (pequena amplitude, normais aproximadas).
  const uniforms = { uTime: { value: 0 } };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float w = sin(position.x * 2.7 + uTime * 1.6) * sin(position.y * 3.1 + uTime * 1.25) * sin(position.z * 2.3 + uTime * 0.9);
       transformed += normal * w * 0.055;`,
    );
  };

  const layout = opts.compact ? COMPACT : WIDE;
  const drops = layout.map((d, i) => {
    const mesh = new Mesh(geometry, material);
    mesh.scale.setScalar(d.r);
    mesh.position.set(d.x, d.y, d.z);
    mesh.userData = { base: d, phase: i * 1.7, speed: 0.45 + (i % 3) * 0.12 };
    scene.add(mesh);
    return mesh;
  });

  const pointer = new Vector2();
  const eased = new Vector2();
  let scroll = 0;
  let easedScroll = 0;
  let visible = true;
  let raf = 0;
  const clock = new Clock();

  function fitBackdrop() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const dist = CAMERA_Z - BACKDROP_Z;
    const visH = 2 * Math.tan((FOV * Math.PI) / 360) * dist;
    const visW = visH * camera.aspect;
    backdrop.scale.set(visW, visH, 1);
    // object-fit: cover, centralizado — igual ao <video> do DOM.
    const va = visW / visH;
    const ma = mediaSize.x / mediaSize.y;
    if (va > ma) {
      texture.repeat.set(1, ma / va);
      texture.offset.set(0, (1 - ma / va) / 2);
    } else {
      texture.repeat.set(va / ma, 1);
      texture.offset.set((1 - va / ma) / 2, 0);
    }
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    uniforms.uTime.value = t;
    eased.lerp(pointer, 1 - Math.pow(0.002, dt));
    easedScroll += (scroll - easedScroll) * (1 - Math.pow(0.004, dt));
    for (const mesh of drops) {
      const { base, phase, speed } = mesh.userData as { base: Drop; phase: number; speed: number };
      const depth = (base.z + 2) / 5; // gotas mais próximas reagem mais
      mesh.position.x = base.x + eased.x * 0.55 * depth;
      mesh.position.y = base.y + eased.y * 0.35 * depth + Math.sin(t * speed + phase) * 0.12 + easedScroll * (2.2 + depth * 2.5);
      mesh.rotation.y += dt * 0.15;
      const breathe = 1 + Math.sin(t * 1.1 + phase) * 0.025;
      mesh.scale.set(base.r * breathe, base.r / breathe, base.r * breathe);
    }
    camera.position.x = eased.x * 0.12;
    camera.position.y = eased.y * 0.08;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(fitBackdrop);
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && document.visibilityState === 'visible';
    if (visible) clock.getDelta();
  });
  io.observe(canvas);
  const onVisibility = () => {
    visible = document.visibilityState === 'visible';
  };
  document.addEventListener('visibilitychange', onVisibility);
  const onLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    opts.onFail?.();
  };
  canvas.addEventListener('webglcontextlost', onLost);

  fitBackdrop();
  frame();

  return {
    setPointer(x, y) {
      pointer.set(x, y);
    },
    setScroll(p) {
      scroll = p;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onLost);
      geometry.dispose();
      material.dispose();
      backdrop.geometry.dispose();
      (backdrop.material as MeshBasicMaterial).dispose();
      texture.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
