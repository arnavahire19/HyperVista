import axios from "axios";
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

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1",
  timeout: 20000
});

export const api = {
  getPresets: async (): Promise<PresetsResponse> => (await http.get("/presets")).data,

  surfaceMesh: async (payload: object): Promise<SurfaceMeshResponse> =>
    (await http.post("/surface/mesh", payload)).data,

  tangentPlane: async (payload: object): Promise<TangentPlaneResponse> =>
    (await http.post("/surface/tangent-plane", payload)).data,

  gradientFlow: async (payload: object): Promise<GradientFlowResponse> =>
    (await http.post("/surface/gradient-flow", payload)).data,

  criticalPoints: async (payload: object): Promise<CriticalPointResponse> =>
    (await http.post("/surface/critical-points", payload)).data,

  vectorField: async (payload: object): Promise<VectorFieldResponse> =>
    (await http.post("/vector-field/analyze", payload)).data,

  coordinateTransform: async (payload: object): Promise<CoordinateTransformResponse> =>
    (await http.post("/coordinates/transform", payload)).data,

  doubleIntegral: async (payload: object): Promise<DoubleIntegralResponse> =>
    (await http.post("/integrals/double", payload)).data,

  tripleIntegral: async (payload: object): Promise<TripleIntegralResponse> =>
    (await http.post("/integrals/triple", payload)).data,

  formula: async (payload: object): Promise<FormulaResponse> =>
    (await http.post("/formula/analyze", payload)).data,

  listScenes: async (): Promise<{ scenes: string[] }> => (await http.get("/scenes")).data,
  saveScene: async (scene_name: string, payload: object): Promise<object> =>
    (await http.post("/scenes", { scene_name, payload })).data,
  loadScene: async (sceneName: string): Promise<{ payload: Record<string, unknown> }> =>
    (await http.get(`/scenes/${encodeURIComponent(sceneName)}`)).data
};

export function apiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (typeof error.response?.data?.detail === "string") {
      return error.response.data.detail;
    }
    return error.message;
  }
  return "Unexpected error";
}
