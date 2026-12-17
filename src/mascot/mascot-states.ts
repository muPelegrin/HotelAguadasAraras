/**
 * Estados da arara e a pose de cada um. A arara vive fora da borda direita da tela: `visible` é a fração
 * da largura dela que entra na tela (0 escondida, nunca mais de 0,55 — ela espia, não aparece inteira).
 */
export type MascotState = 'hidden' | 'peek' | 'reveal' | 'reaction' | 'retreat';

export type Pose = {
  /** Fração da largura da arara dentro da tela (0..0,55). */
  visible: number;
  /** Altura do olho em fração da altura da janela. */
  y: number;
  scale: number;
  /** Giro da cabeça (radianos; negativo olha para a esquerda, para o conteúdo). */
  yaw: number;
  /** Inclinação vertical da cabeça (radianos; positivo olha para baixo). */
  pitch: number;
  /** Inclinação lateral da cabeça (radianos). */
  tilt: number;
};

export type StationId = 'hero' | 'lazer' | 'dia' | 'final';

export type Station = {
  id: StationId;
  /** Seletor do elemento que liga e desliga a estação. */
  anchor: string;
  y: number;
  /** Altura no celular (a área livre da foto fica acima do texto). */
  yPhone?: number;
  visible: number;
  scale: number;
  /** Aparece também no celular. */
  mobile: boolean;
  /** Seletor de uma foto que fica NA FRENTE da arara (ela se esconde atrás). */
  behind?: string;
};

export const MAX_VISIBLE = 0.55;

export function poseFor(state: MascotState, station: Station, viewport: { w: number; h: number }): Pose {
  const phone = viewport.w < 768;
  const scale = phone ? station.scale * 0.62 : station.scale;
  const base = { y: phone ? (station.yPhone ?? station.y) : station.y, scale, yaw: 0, pitch: 0, tilt: 0 };
  const shown = Math.min(MAX_VISIBLE, station.visible);
  switch (state) {
    case 'hidden':
    case 'retreat':
      return { ...base, visible: 0 };
    case 'peek':
      // Só a cabeça: olha para o conteúdo, desconfiada.
      return { ...base, visible: Math.min(0.3, shown - 0.1), yaw: -0.16, tilt: -0.05 };
    case 'reveal':
      return { ...base, visible: shown, yaw: -0.1, tilt: -0.04 };
    case 'reaction':
      // Curiosa: inclina a cabeça para o lado.
      return { ...base, visible: shown, yaw: -0.06, tilt: 0.14, pitch: 0.04 };
  }
}
