import { create } from "zustand";

import { api, apiErrorMessage } from "../api/client";
import type {
  CoordinateTransformResponse,
  CriticalPointResponse,
  DoubleIntegralResponse,
  FormulaResponse,
  GradientFlowResponse,
  PresetsResponse,
  SurfaceMeshResponse,
  TangentPlaneResponse,
  TripleIntegralResponse,
  VectorFieldResponse
} from "../types/math";

export type HyperTab =
  | "surface"
  | "gradient"
  | "vector"
  | "coordinates"
  | "integrals"
  | "formula";

type RequestState = {
  loading: boolean;
  error: string | null;
};

interface HyperVistaState extends RequestState {
  activeTab: HyperTab;
  expression: string;
  parameters: Record<string, number>;
  density: number;
  xRange: { min: number; max: number };
  yRange: { min: number; max: number };
  wireframe: boolean;
  opacity: number;
  selectedPoint: { x: number; y: number } | null;

  vectorFx: string;
  vectorFy: string;
  coordMode: string;
  coordValues: number[];
  integralExpression: string;
  tripleExpression: string;

  presets: PresetsResponse | null;
  scenes: string[];
  surfaceMesh: SurfaceMeshResponse | null;
  tangentPlane: TangentPlaneResponse | null;
  gradientFlow: GradientFlowResponse | null;
  criticalPoints: CriticalPointResponse | null;
  vectorField: VectorFieldResponse | null;
  coordinateTransform: CoordinateTransformResponse | null;
  doubleIntegral: DoubleIntegralResponse | null;
  tripleIntegral: TripleIntegralResponse | null;
  formula: FormulaResponse | null;

  setActiveTab: (tab: HyperTab) => void;
  setExpression: (expression: string) => void;
  setDensity: (density: number) => void;
  setRange: (axis: "x" | "y", side: "min" | "max", value: number) => void;
  setParameter: (name: string, value: number) => void;
  setWireframe: (enabled: boolean) => void;
  setOpacity: (opacity: number) => void;
  setSelectedPoint: (point: { x: number; y: number } | null) => void;
  setVectorExpression: (axis: "x" | "y", expression: string) => void;
  setCoordMode: (mode: string) => void;
  setCoordValue: (index: number, value: number) => void;
  setIntegralExpression: (expression: string) => void;
  setTripleExpression: (expression: string) => void;

  fetchPresets: () => Promise<void>;
  fetchSurface: () => Promise<void>;
  fetchFormula: () => Promise<void>;
  fetchTangentPlane: () => Promise<void>;
  fetchCriticalPoints: () => Promise<void>;
  fetchGradientFlow: (mode: "ascent" | "descent") => Promise<void>;
  fetchVectorField: () => Promise<void>;
  fetchCoordinateTransform: () => Promise<void>;
  fetchDoubleIntegral: () => Promise<void>;
  fetchTripleIntegral: () => Promise<void>;
  saveScene: (name: string) => Promise<void>;
  listScenes: () => Promise<void>;
  loadScene: (name: string) => Promise<void>;
}

const withRequest = async (
  set: (partial: Partial<HyperVistaState>) => void,
  work: () => Promise<void>
) => {
  pendingRequestCount += 1;
  set({ loading: true, error: null });
  try {
    await work();
  } catch (error) {
    set({ error: apiErrorMessage(error) });
  } finally {
    pendingRequestCount = Math.max(0, pendingRequestCount - 1);
    set({ loading: pendingRequestCount > 0 });
  }
};

let pendingRequestCount = 0;
let surfaceRequestToken = 0;

export const useHyperVistaStore = create<HyperVistaState>((set, get) => ({
  activeTab: "surface",
  expression: "sin(x)*cos(y)",
  parameters: {},
  density: 90,
  xRange: { min: -5, max: 5 },
  yRange: { min: -5, max: 5 },
  wireframe: false,
  opacity: 0.9,
  selectedPoint: { x: 0.5, y: 0.5 },
  vectorFx: "-y",
  vectorFy: "x",
  coordMode: "cartesian_to_polar",
  coordValues: [1.25, 0.75, 1.5],
  integralExpression: "x^2 + y^2",
  tripleExpression: "x^2 + y^2 + z^2",
  presets: null,
  scenes: [],
  loading: false,
  error: null,
  surfaceMesh: null,
  tangentPlane: null,
  gradientFlow: null,
  criticalPoints: null,
  vectorField: null,
  coordinateTransform: null,
  doubleIntegral: null,
  tripleIntegral: null,
  formula: null,
  hypersurface: null,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setExpression: (expression) => set({ expression }),
  setDensity: (density) => set({ density }),
  setRange: (axis, side, value) =>
    set((state) => ({
      xRange: axis === "x" ? { ...state.xRange, [side]: value } : state.xRange,
      yRange: axis === "y" ? { ...state.yRange, [side]: value } : state.yRange
    })),
  setParameter: (name, value) =>
    set((state) => ({ parameters: { ...state.parameters, [name]: value } })),
  setWireframe: (wireframe) => set({ wireframe }),
  setOpacity: (opacity) => set({ opacity }),
  setSelectedPoint: (selectedPoint) => set({ selectedPoint }),
  setVectorExpression: (axis, expression) =>
    set((state) => (axis === "x" ? { vectorFx: expression } : { vectorFy: expression })),
  setCoordMode: (coordMode) => set({ coordMode }),
  setCoordValue: (index, value) =>
    set((state) => {
      const next = [...state.coordValues];
      next[index] = value;
      return { coordValues: next };
    }),
  setIntegralExpression: (integralExpression) => set({ integralExpression }),
  setTripleExpression: (tripleExpression) => set({ tripleExpression }),

  fetchPresets: async () =>
    withRequest(set, async () => {
      const presets = await api.getPresets();
      set({ presets });
    }),

  fetchSurface: async () =>
    withRequest(set, async () => {
      const requestToken = ++surfaceRequestToken;
      const state = get();
      const mesh = await api.surfaceMesh({
        expression: state.expression,
        parameters: state.parameters,
        x_range: state.xRange,
        y_range: state.yRange,
        density: state.density
      });

      if (requestToken !== surfaceRequestToken) {
        return;
      }

      const merged = { ...state.parameters };
      for (const name of mesh.detected_parameters) {
        if (merged[name] === undefined) {
          merged[name] = mesh.parameter_defaults[name] ?? 1;
        }
      }

      set({ surfaceMesh: mesh, parameters: merged });
    }),

  fetchFormula: async () =>
    withRequest(set, async () => {
      const state = get();
      const formula = await api.formula({ expression: state.expression, parameters: state.parameters });
      set({ formula });
    }),

  fetchTangentPlane: async () =>
    withRequest(set, async () => {
      const state = get();
      if (!state.selectedPoint) {
        return;
      }
      const tangentPlane = await api.tangentPlane({
        expression: state.expression,
        parameters: state.parameters,
        x_range: state.xRange,
        y_range: state.yRange,
        density: state.density,
        point_x: state.selectedPoint.x,
        point_y: state.selectedPoint.y
      });
      set({ tangentPlane });
    }),

  fetchCriticalPoints: async () =>
    withRequest(set, async () => {
      const state = get();
      const criticalPoints = await api.criticalPoints({
        expression: state.expression,
        parameters: state.parameters,
        x_range: state.xRange,
        y_range: state.yRange,
        density: state.density,
        search_grid: 6
      });
      set({ criticalPoints });
    }),

  fetchGradientFlow: async (mode) =>
    withRequest(set, async () => {
      const state = get();
      const gradientFlow = await api.gradientFlow({
        expression: state.expression,
        parameters: state.parameters,
        x_range: state.xRange,
        y_range: state.yRange,
        density: state.density,
        mode,
        speed: 1,
        steps: 120,
        field_density: 16
      });
      set({ gradientFlow });
    }),

  fetchVectorField: async () =>
    withRequest(set, async () => {
      const state = get();
      const vectorField = await api.vectorField({
        fx_expression: state.vectorFx,
        fy_expression: state.vectorFy,
        parameters: state.parameters,
        x_range: state.xRange,
        y_range: state.yRange,
        density: 18,
        streamline_steps: 100
      });
      set({ vectorField });
    }),

  fetchCoordinateTransform: async () =>
    withRequest(set, async () => {
      const state = get();
      const coordinateTransform = await api.coordinateTransform({
        mode: state.coordMode,
        values:
          state.coordMode.includes("polar") && state.coordMode.includes("cartesian")
            ? state.coordValues.slice(0, 2)
            : state.coordValues.slice(0, 3),
        interpolation_steps: 28,
        grid_resolution: 14
      });
      set({ coordinateTransform });
    }),

  fetchDoubleIntegral: async () =>
    withRequest(set, async () => {
      const state = get();
      const doubleIntegral = await api.doubleIntegral({
        expression: state.integralExpression,
        parameters: state.parameters,
        x_range: state.xRange,
        y_range: state.yRange,
        density: 24
      });
      set({ doubleIntegral });
    }),

  fetchTripleIntegral: async () =>
    withRequest(set, async () => {
      const state = get();
      const tripleIntegral = await api.tripleIntegral({
        expression: state.tripleExpression,
        parameters: state.parameters,
        x_range: { min: -1, max: 1 },
        y_range: { min: -1, max: 1 },
        z_range: { min: -1, max: 1 },
        density: 10
      });
      set({ tripleIntegral });
    }),


  saveScene: async (name) =>
    withRequest(set, async () => {
      const state = get();
      const payload = {
        expression: state.expression,
        parameters: state.parameters,
        density: state.density,
        xRange: state.xRange,
        yRange: state.yRange,
        vectorFx: state.vectorFx,
        vectorFy: state.vectorFy,
        coordMode: state.coordMode,
        coordValues: state.coordValues,
        integralExpression: state.integralExpression,
        tripleExpression: state.tripleExpression,
        
        
      };
      await api.saveScene(name, payload);
      const scenes = await api.listScenes();
      set({ scenes: scenes.scenes });
    }),

  listScenes: async () =>
    withRequest(set, async () => {
      const scenes = await api.listScenes();
      set({ scenes: scenes.scenes });
    }),

  loadScene: async (name) =>
    withRequest(set, async () => {
      const { payload } = await api.loadScene(name);
      const parsed = payload as Partial<HyperVistaState>;
      set({
        expression: parsed.expression ?? get().expression,
        parameters: parsed.parameters ?? get().parameters,
        density: parsed.density ?? get().density,
        xRange: parsed.xRange ?? get().xRange,
        yRange: parsed.yRange ?? get().yRange,
        vectorFx: parsed.vectorFx ?? get().vectorFx,
        vectorFy: parsed.vectorFy ?? get().vectorFy,
        coordMode: parsed.coordMode ?? get().coordMode,
        coordValues: parsed.coordValues ?? get().coordValues,
        integralExpression: parsed.integralExpression ?? get().integralExpression,
        tripleExpression: parsed.tripleExpression ?? get().tripleExpression,
      });
    })
}));
