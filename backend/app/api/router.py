from fastapi import APIRouter, HTTPException

from app.schemas.math import (
    CoordinateTransformRequest,
    CriticalPointRequest,
    DoubleIntegralRequest,
    FormulaRequest,
    GradientFlowRequest,
    SceneSaveRequest,
    SurfaceRequest,
    TangentPlaneRequest,
    TripleIntegralRequest,
    VectorFieldRequest,
)
from app.services.numerical import (
    build_surface_mesh,
    coordinate_transform,
    critical_points,
    double_integral,
    gradient_flow,
    tangent_plane,
    triple_integral,
    vector_field,
)
from app.services.parser import EquationValidationError, parse_math_expression
from app.services.presets import gallery_presets
from app.services.scene_store import list_scenes, load_scene, save_scene
from app.services.symbolic import symbolic_formula_analysis


api_router = APIRouter()


@api_router.get("/presets")
def get_presets() -> dict[str, object]:
    return gallery_presets()


@api_router.post("/equation/validate")
def validate_equation(payload: FormulaRequest) -> dict[str, object]:
    try:
        _, variables, parameters = parse_math_expression(payload.expression)
        return {"valid": True, "variables": variables, "parameters": parameters}
    except EquationValidationError as exc:
        return {"valid": False, "error": str(exc)}


@api_router.post("/surface/mesh")
def surface_mesh_endpoint(payload: SurfaceRequest) -> dict[str, object]:
    try:
        return build_surface_mesh(payload)
    except EquationValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@api_router.post("/surface/tangent-plane")
def tangent_plane_endpoint(payload: TangentPlaneRequest) -> dict[str, object]:
    try:
        return tangent_plane(payload)
    except EquationValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@api_router.post("/surface/gradient-flow")
def gradient_flow_endpoint(payload: GradientFlowRequest) -> dict[str, object]:
    try:
        return gradient_flow(payload)
    except EquationValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@api_router.post("/surface/critical-points")
def critical_points_endpoint(payload: CriticalPointRequest) -> dict[str, object]:
    try:
        return critical_points(payload)
    except EquationValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@api_router.post("/vector-field/analyze")
def vector_field_endpoint(payload: VectorFieldRequest) -> dict[str, object]:
    try:
        return vector_field(payload)
    except EquationValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@api_router.post("/coordinates/transform")
def coordinate_transform_endpoint(payload: CoordinateTransformRequest) -> dict[str, object]:
    try:
        return coordinate_transform(payload)
    except EquationValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@api_router.post("/integrals/double")
def double_integral_endpoint(payload: DoubleIntegralRequest) -> dict[str, object]:
    try:
        return double_integral(payload)
    except EquationValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@api_router.post("/integrals/triple")
def triple_integral_endpoint(payload: TripleIntegralRequest) -> dict[str, object]:
    try:
        return triple_integral(payload)
    except EquationValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@api_router.post("/formula/analyze")
def formula_engine_endpoint(payload: FormulaRequest) -> dict[str, object]:
    try:
        return symbolic_formula_analysis(payload.expression)
    except EquationValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@api_router.get("/scenes")
def list_scenes_endpoint() -> dict[str, object]:
    return {"scenes": list_scenes()}


@api_router.post("/scenes")
def save_scene_endpoint(payload: SceneSaveRequest) -> dict[str, object]:
    return save_scene(payload.scene_name, payload.payload)


@api_router.get("/scenes/{scene_name}")
def load_scene_endpoint(scene_name: str) -> dict[str, object]:
    try:
        return load_scene(scene_name)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Scene not found") from exc
