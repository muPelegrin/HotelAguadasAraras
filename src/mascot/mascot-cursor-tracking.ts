/**
 * Olhar da arara: segue o cursor dentro de ângulos pequenos e com saturação suave (tanh), para nunca
 * "perseguir" o visitante. Em telas de toque não há cursor: quem chama passa `null` e ela volta ao repouso.
 */
export type Point = { x: number; y: number };

export function lookAngles(cursor: Point, eye: Point, limits = { yaw: 0.24, pitch: 0.14 }): { yaw: number; pitch: number } {
  const dx = cursor.x - eye.x;
  const dy = cursor.y - eye.y;
  if (dx === 0 && dy === 0) return { yaw: 0, pitch: 0 };
  return { yaw: limits.yaw * Math.tanh(dx / 600), pitch: limits.pitch * Math.tanh(dy / 400) };
}

/** Liga o rastreio do cursor (só ponteiro fino). Devolve a função de desligar. */
export function trackCursor(onPoint: (p: Point | null) => void): () => void {
  if (!window.matchMedia('(pointer: fine)').matches) return () => {};
  const move = (e: PointerEvent) => onPoint({ x: e.clientX, y: e.clientY });
  const leave = () => onPoint(null);
  window.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  return () => {
    window.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', leave);
  };
}
