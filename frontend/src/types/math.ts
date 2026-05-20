export interface NumericRange {
  min: number;
  max: number;
}

export interface SurfaceMeshResponse {
  x_values: number[];
  y_values: number[];
  z_values: number[][];
  faces: number[][];
  parameter_defaults: Record<string, number>;
  detected_parameters: string[];
  expression_latex: string;
  stats: { z_min: number; z_max: number; z_mean: number };
}

export interface TangentPlaneResponse {
  point: { x: number; y: number; z: number };
  partials: { fx: number; fy: number };
  normal_vector: [number, number, number];
  tangent_vectors: [number, number, number][];
  x_values: number[];
  y_values: number[];
  z_values: number[][];
  plane_equation_text: string;
  plane_equation_latex: string;
}

export interface CriticalPoint {
  x: number;
  y: number;
  z: number;
  type: string;
  hessian_determinant: number;
  f_xx: number;
  f_yy: number;
  f_xy: number;
}

export interface CriticalPointResponse {
  points: CriticalPoint[];
  gradient_latex: [string, string];
  hessian_latex: [[string, string], [string, string]];
}

export interface Arrow2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  magnitude: number;
}

export interface GradientFlowResponse {
  arrows: Arrow2D[];
  trails: number[][][];
  gradient_latex: [string, string];
  mode: "ascent" | "descent";
}

export interface VectorFieldResponse {
  x_values: number[];
  y_values: number[];
  magnitude: number[][];
  divergence: number[][];
  curl: number[][];
  arrows: Arrow2D[];
  streamlines: number[][][];
  divergence_latex: string;
  curl_latex: string;
}

export interface CoordinateTransformResponse {
  mode: string;
  input_values: number[];
  output_values: number[];
  output_labels: string[];
  interpolation_frames: number[][];
  grid_points: number[][];
}

export interface DoubleIntegralResponse {
  approximation: number;
  exact_value: number | null;
  riemann_bars: Array<{ x: number; y: number; z: number; dx: number; dy: number }>;
  density: number;
  cell_area: number;
}

export interface TripleIntegralResponse {
  approximation: number;
  exact_value: number | null;
  layer_slices: Array<{ z: number; volume_slice: number }>;
  cell_volume: number;
  density: number;
}

export interface FormulaResponse {
  expression_latex: string;
  variables: string[];
  parameters: string[];
  gradient_latex: string[];
  hessian_latex: string[][];
  gradient_norm_squared_latex: string;
}

export interface PresetsResponse {
  surface_presets: Array<{ name: string; expression: string; description: string }>;
  vector_field_presets: Array<{ name: string; fx_expression: string; fy_expression: string }>;
}
