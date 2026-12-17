let cached: boolean | null = null;

/**
 * WebGL2 com aceleração de hardware disponível. Renderizadores por software (SwiftShader, llvmpipe)
 * ficam com a versão estática, porque o 3D ficaria lento demais.
 * `?3d=force` força o 3D (depuração e testes); `?3d=off` desliga.
 */
export function canUseWebGL(): boolean {
  if (cached !== null) return cached;
  const flag = new URLSearchParams(window.location.search).get('3d');
  if (flag === 'off') return (cached = false);
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return (cached = false);
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererName = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    const software = /swiftshader|llvmpipe|software/i.test(rendererName);
    cached = flag === 'force' ? true : !software;
    (gl.getExtension('WEBGL_lose_context') as { loseContext?: () => void } | null)?.loseContext?.();
  } catch {
    cached = false;
  }
  return cached;
}
