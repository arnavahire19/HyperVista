from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator


class NumericRange(BaseModel):
    min: float
    max: float

    @field_validator("max")
    @classmethod
    def validate_range(cls, max_value: float, values: Any) -> float:
        min_value = values.data.get("min")
        if min_value is not None and max_value <= min_value:
            raise ValueError("max must be greater than min")
        return max_value


class EquationRequest(BaseModel):
    expression: str = Field(min_length=1, max_length=500)
    parameters: dict[str, float] = Field(default_factory=dict)


class SurfaceRequest(EquationRequest):
    x_range: NumericRange = Field(default_factory=lambda: NumericRange(min=-5.0, max=5.0))
    y_range: NumericRange = Field(default_factory=lambda: NumericRange(min=-5.0, max=5.0))
    density: int = Field(default=80, ge=12, le=260)


class TangentPlaneRequest(SurfaceRequest):
    point_x: float
    point_y: float
    patch_size: float = Field(default=1.2, ge=0.25, le=6.0)


class GradientFlowRequest(SurfaceRequest):
    mode: Literal["ascent", "descent"] = "descent"
    speed: float = Field(default=1.0, ge=0.1, le=8.0)
    steps: int = Field(default=140, ge=10, le=1000)
    field_density: int = Field(default=20, ge=6, le=80)


class CriticalPointRequest(SurfaceRequest):
    search_grid: int = Field(default=7, ge=3, le=20)


class VectorFieldRequest(BaseModel):
    fx_expression: str = Field(min_length=1, max_length=500)
    fy_expression: str = Field(min_length=1, max_length=500)
    parameters: dict[str, float] = Field(default_factory=dict)
    x_range: NumericRange = Field(default_factory=lambda: NumericRange(min=-5.0, max=5.0))
    y_range: NumericRange = Field(default_factory=lambda: NumericRange(min=-5.0, max=5.0))
    density: int = Field(default=20, ge=6, le=80)
    streamline_steps: int = Field(default=120, ge=20, le=1000)


class CoordinateTransformRequest(BaseModel):
    mode: Literal[
        "cartesian_to_polar",
        "polar_to_cartesian",
        "cartesian_to_cylindrical",
        "cylindrical_to_cartesian",
        "cartesian_to_spherical",
        "spherical_to_cartesian",
    ]
    values: list[float] = Field(min_length=2, max_length=3)
    interpolation_steps: int = Field(default=30, ge=8, le=120)
    grid_resolution: int = Field(default=16, ge=6, le=48)


class DoubleIntegralRequest(EquationRequest):
    x_range: NumericRange = Field(default_factory=lambda: NumericRange(min=-2.0, max=2.0))
    y_range: NumericRange = Field(default_factory=lambda: NumericRange(min=-2.0, max=2.0))
    density: int = Field(default=30, ge=6, le=150)


class TripleIntegralRequest(EquationRequest):
    x_range: NumericRange = Field(default_factory=lambda: NumericRange(min=-1.0, max=1.0))
    y_range: NumericRange = Field(default_factory=lambda: NumericRange(min=-1.0, max=1.0))
    z_range: NumericRange = Field(default_factory=lambda: NumericRange(min=-1.0, max=1.0))
    density: int = Field(default=14, ge=4, le=40)


class FormulaRequest(EquationRequest):
    pass

class SceneSaveRequest(BaseModel):
    scene_name: str = Field(min_length=1, max_length=120)
    payload: dict[str, Any]
