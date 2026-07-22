export const MODE_COUNT = 18;

export interface CircularPlateMode {
  id: string;
  angularOrder: number;
  radialOrder: number;
  radialWave: number;
  radialPhase: number;
  angularPhase: number;
  naturalFrequency: number;
  label: string;
}

// Dimensionless, clamped circular-plate inspired modal basis. Frequencies are
// perceptually scaled into the musical range; nodal topology follows (m, n).
export const CIRCULAR_PLATE_MODES: readonly CircularPlateMode[] = [
  { id: "M00", angularOrder: 0, radialOrder: 1, radialWave: 3.05, radialPhase: 1.5708, angularPhase: 0.0, naturalFrequency: 73, label: "轴对称 · 一阶" },
  { id: "M01", angularOrder: 0, radialOrder: 2, radialWave: 6.30, radialPhase: 1.5708, angularPhase: 0.0, naturalFrequency: 110, label: "同心双环" },
  { id: "M02", angularOrder: 0, radialOrder: 3, radialWave: 9.45, radialPhase: 1.5708, angularPhase: 0.0, naturalFrequency: 165, label: "同心三环" },
  { id: "M03", angularOrder: 0, radialOrder: 4, radialWave: 12.60, radialPhase: 1.5708, angularPhase: 0.0, naturalFrequency: 247, label: "同心多环" },
  { id: "M20", angularOrder: 2, radialOrder: 1, radialWave: 4.60, radialPhase: 0.0, angularPhase: 0.10, naturalFrequency: 196, label: "双轴花瓣" },
  { id: "M21", angularOrder: 2, radialOrder: 2, radialWave: 7.75, radialPhase: 0.0, angularPhase: 0.48, naturalFrequency: 294, label: "双轴蛛网" },
  { id: "M30", angularOrder: 3, radialOrder: 1, radialWave: 5.85, radialPhase: 0.0, angularPhase: 0.0, naturalFrequency: 330, label: "三向花瓣" },
  { id: "M31", angularOrder: 3, radialOrder: 2, radialWave: 9.00, radialPhase: 0.0, angularPhase: 0.30, naturalFrequency: 392, label: "三向闭合曲线" },
  { id: "M40", angularOrder: 4, radialOrder: 1, radialWave: 7.00, radialPhase: 0.0, angularPhase: 0.20, naturalFrequency: 440, label: "四向花瓣" },
  { id: "M41", angularOrder: 4, radialOrder: 2, radialWave: 10.15, radialPhase: 0.0, angularPhase: 0.62, naturalFrequency: 523, label: "四向蛛网" },
  { id: "M50", angularOrder: 5, radialOrder: 1, radialWave: 8.15, radialPhase: 0.0, angularPhase: 0.0, naturalFrequency: 587, label: "五向花瓣" },
  { id: "M51", angularOrder: 5, radialOrder: 2, radialWave: 11.30, radialPhase: 0.0, angularPhase: 0.33, naturalFrequency: 659, label: "五向多环" },
  { id: "M60", angularOrder: 6, radialOrder: 1, radialWave: 9.30, radialPhase: 0.0, angularPhase: 0.18, naturalFrequency: 784, label: "六向放射" },
  { id: "M61", angularOrder: 6, radialOrder: 2, radialWave: 12.45, radialPhase: 0.0, angularPhase: 0.52, naturalFrequency: 880, label: "六向蛛网" },
  { id: "M80", angularOrder: 8, radialOrder: 1, radialWave: 11.55, radialPhase: 0.0, angularPhase: 0.05, naturalFrequency: 1047, label: "八向放射" },
  { id: "M81", angularOrder: 8, radialOrder: 2, radialWave: 14.70, radialPhase: 0.0, angularPhase: 0.36, naturalFrequency: 1175, label: "八向高阶" },
  { id: "M82", angularOrder: 8, radialOrder: 3, radialWave: 17.85, radialPhase: 0.0, angularPhase: 0.68, naturalFrequency: 1397, label: "八向多环" },
  { id: "M63", angularOrder: 6, radialOrder: 4, radialWave: 18.75, radialPhase: 0.0, angularPhase: 0.82, naturalFrequency: 1760, label: "高阶复合蛛网" },
] as const;

export const MODE_GLSL_CONSTANTS = `
const int MODE_COUNT = ${MODE_COUNT};
const float MODE_M[MODE_COUNT] = float[MODE_COUNT](${CIRCULAR_PLATE_MODES.map((m) => m.angularOrder.toFixed(1)).join(",")});
const float MODE_K[MODE_COUNT] = float[MODE_COUNT](${CIRCULAR_PLATE_MODES.map((m) => m.radialWave.toFixed(4)).join(",")});
const float MODE_RP[MODE_COUNT] = float[MODE_COUNT](${CIRCULAR_PLATE_MODES.map((m) => m.radialPhase.toFixed(4)).join(",")});
const float MODE_AP[MODE_COUNT] = float[MODE_COUNT](${CIRCULAR_PLATE_MODES.map((m) => m.angularPhase.toFixed(4)).join(",")});
`;

export const createModeArray = () => new Float32Array(MODE_COUNT);

