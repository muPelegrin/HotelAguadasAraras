/**
 * Lâmina d'água interativa sobre a foto aérea real da piscina.
 * Simulação da equação de onda em duas texturas alternadas (ping-pong); a altura vira normal,
 * que desloca a foto (refração) e gera o brilho especular do sol. O cursor ou o toque cria ondulações.
 */
import {
  Clock,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NearestFilter,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  Vector2,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';

export type PoolRipples = {
  dispose(): void;
  /** Gota na posição normalizada (0..1, origem no canto superior esquerdo). */
  drop(x: number, y: number, strength?: number, radius?: number): void;
};

const quadVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const simFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uState;
  uniform vec2 uDelta;
  uniform vec4 uDrop; // xy = posição (uv), z = raio, w = força
  uniform float uAspect;
  varying vec2 vUv;
  const float PI = 3.141592653589793;
  void main() {
    vec4 info = texture2D(uState, vUv);
    vec2 dx = vec2(uDelta.x, 0.0);
    vec2 dy = vec2(0.0, uDelta.y);
    float avg = (texture2D(uState, vUv - dx).r + texture2D(uState, vUv - dy).r +
                 texture2D(uState, vUv + dx).r + texture2D(uState, vUv + dy).r) * 0.25;
    info.g += (avg - info.r) * 2.0;
    info.g *= 0.986;
    info.r += info.g;
    info.r *= 0.999;
    if (uDrop.w != 0.0) {
      vec2 d = (uDrop.xy - vUv) * vec2(uAspect, 1.0);
      float drop = max(0.0, 1.0 - length(d) / uDrop.z);
      drop = 0.5 - cos(drop * PI) * 0.5;
      info.r += drop * uDrop.w;
    }
    gl_FragColor = info;
  }
`;

const renderFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uState;
  uniform sampler2D uPhoto;
  uniform vec2 uDelta;
  uniform vec4 uCover; // xy = repeat, zw = offset (object-fit: cover)
  uniform vec2 uLight;
  varying vec2 vUv;
  void main() {
    float h = texture2D(uState, vUv).r;
    float hx = texture2D(uState, vUv + vec2(uDelta.x, 0.0)).r - texture2D(uState, vUv - vec2(uDelta.x, 0.0)).r;
    float hy = texture2D(uState, vUv + vec2(0.0, uDelta.y)).r - texture2D(uState, vUv - vec2(0.0, uDelta.y)).r;
    vec3 n = normalize(vec3(-hx * 3.0, -hy * 3.0, 1.0));
    vec2 uv = vUv * uCover.xy + uCover.zw;
    vec2 refracted = uv + n.xy * 0.045;
    vec3 color = texture2D(uPhoto, refracted).rgb;
    // Sol baixo vindo do alto à direita: brilho especular nas cristas.
    vec3 l = normalize(vec3(uLight, 0.9));
    vec3 r = reflect(-l, n);
    float spec = pow(max(r.z, 0.0), 180.0);
    float crest = clamp(h * 6.0, 0.0, 1.0);
    color += vec3(1.0, 0.98, 0.92) * spec * 0.9;
    color *= 1.0 + crest * 0.08;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export function mountPoolRipples(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  opts: { compact: boolean; onFail?: () => void },
): PoolRipples {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.compact ? 1.5 : 2));
  renderer.outputColorSpace = SRGBColorSpace;
  if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) {
    renderer.dispose();
    throw new Error('Sem suporte a render target de ponto flutuante');
  }

  const res = opts.compact ? 160 : 256;
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new PlaneGeometry(2, 2);
  const rtOptions = { type: HalfFloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false };
  let targets = [new WebGLRenderTarget(res, res, rtOptions), new WebGLRenderTarget(res, res, rtOptions)];
  let read = 0;

  const simMaterial = new ShaderMaterial({
    vertexShader: quadVertex,
    fragmentShader: simFragment,
    uniforms: {
      uState: { value: targets[0].texture },
      uDelta: { value: new Vector2(1 / res, 1 / res) },
      uDrop: { value: new Vector4() },
      uAspect: { value: 1 },
    },
    depthTest: false,
    depthWrite: false,
  });
  const simScene = new Scene();
  simScene.add(new Mesh(quad, simMaterial));

  const photo = new Texture(image);
  photo.colorSpace = SRGBColorSpace;
  photo.minFilter = LinearFilter;
  photo.generateMipmaps = false;
  photo.needsUpdate = true;

  const renderMaterial = new ShaderMaterial({
    vertexShader: quadVertex,
    fragmentShader: renderFragment,
    uniforms: {
      uState: { value: targets[0].texture },
      uPhoto: { value: photo },
      uDelta: { value: new Vector2(1 / res, 1 / res) },
      uCover: { value: new Vector4(1, 1, 0, 0) },
      uLight: { value: new Vector2(0.45, 0.55) },
    },
    depthTest: false,
    depthWrite: false,
  });
  const scene = new Scene();
  scene.add(new Mesh(quad, renderMaterial));

  const pending: Vector4[] = [];
  let visible = false;
  let raf = 0;
  let disposed = false;
  let idle = 0;
  const clock = new Clock();

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    const va = w / h;
    const ma = (image.naturalWidth || 1) / (image.naturalHeight || 1);
    const cover = renderMaterial.uniforms.uCover.value as Vector4;
    // Textura com flipY: v cresce para cima, igual à UV do quad.
    if (va > ma) cover.set(1, ma / va, 0, (1 - ma / va) / 2);
    else cover.set(va / ma, 1, (1 - va / ma) / 2, 0);
    simMaterial.uniforms.uAspect.value = va;
  }

  function step(drop: Vector4 | null) {
    simMaterial.uniforms.uState.value = targets[read].texture;
    (simMaterial.uniforms.uDrop.value as Vector4).copy(drop ?? new Vector4(0, 0, 0, 0));
    renderer.setRenderTarget(targets[1 - read]);
    renderer.render(simScene, camera);
    read = 1 - read;
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const dt = clock.getDelta();
    // Gotas espontâneas ocasionais, como folhas caindo na água.
    idle += dt;
    if (idle > 2.6) {
      idle = Math.random() * 1.2;
      pending.push(new Vector4(0.15 + Math.random() * 0.7, 0.15 + Math.random() * 0.7, 0.02, 0.018));
    }
    step(pending.shift() ?? null);
    step(pending.shift() ?? null);
    renderMaterial.uniforms.uState.value = targets[read].texture;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && document.visibilityState === 'visible';
    if (visible) clock.getDelta();
  });
  io.observe(canvas);
  const onLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    opts.onFail?.();
  };
  canvas.addEventListener('webglcontextlost', onLost);

  resize();
  frame();

  return {
    drop(x, y, strength = 0.03, radius = 0.028) {
      if (pending.length < 8) pending.push(new Vector4(x, 1 - y, radius, strength));
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      targets.forEach((t) => t.dispose());
      targets = [];
      quad.dispose();
      simMaterial.dispose();
      renderMaterial.dispose();
      photo.dispose();
      renderer.dispose();
    },
  };
}
