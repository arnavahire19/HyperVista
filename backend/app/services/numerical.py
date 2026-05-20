from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Callable

import numpy as np
import sympy as sp

from app.schemas.math import (
    CoordinateTransformRequest,
    CriticalPointRequest,
    DoubleIntegralRequest,
    GradientFlowRequest,
    NumericRange,
    SurfaceRequest,
    TangentPlaneRequest,
    TripleIntegralRequest,
    VectorFieldRequest,
)
from app.services.parser import EquationValidationError, parse_math_expression


@dataclass
class CompiledExpression2D:
    expression: sp.Expr
    parameter_names: list[str]
    function: Callable[..., np.ndarray]


def _linspace(value_range: NumericRange, density: int) -> np.ndarray:
    return np.linspace(value_range.min, value_range.max, density, dtype=np.float64)


def _to_float(value: object) -> float:
    as_complex = complex(value)
    if abs(as_complex.imag) > 1e-9:
        return float("nan")
    return float(as_complex.real)


def _default_parameter_map(parameter_names: list[str], provided: dict[str, float]) -> dict[str, float]:
    merged = {name: float(provided.get(name, 1.0)) for name in parameter_names}
    return merged


def _safe_lambdify_2d(expression: str) -> CompiledExpression2D:
    expr, _, parameter_names = parse_math_expression(expression)
    x, y = sp.symbols("x y", real=True)
    params = [sp.Symbol(name, real=True) for name in parameter_names]
    fn = sp.lambdify((x, y, *params), expr, modules="numpy")
    return CompiledExpression2D(expression=expr, parameter_names=parameter_names, function=fn)


def build_surface_mesh(payload: SurfaceRequest) -> dict[str, object]:
    compiled = _safe_lambdify_2d(payload.expression)
    params = _default_parameter_map(compiled.parameter_names, payload.parameters)
    xs = _linspace(payload.x_range, payload.density)
    ys = _linspace(payload.y_range, payload.density)
    grid_x, grid_y = np.meshgrid(xs, ys, indexing="xy")

    param_values = [params[name] for name in compiled.parameter_names]
    with np.errstate(all="ignore"):
        z_values = np.real_if_close(compiled.function(grid_x, grid_y, *param_values))
    if np.isscalar(z_values):
        z_values = np.full_like(grid_x, float(z_values), dtype=np.float64)
    z_values = np.asarray(z_values, dtype=np.float64)

    faces: list[list[int]] = []
    cols = len(xs)
    rows = len(ys)
    for row in range(rows - 1):
        for col in range(cols - 1):
            p1 = row * cols + col
            p2 = p1 + 1
            p3 = p1 + cols
            p4 = p3 + 1
            if (
                np.isnan(z_values[row, col])
                or np.isnan(z_values[row, col + 1])
                or np.isnan(z_values[row + 1, col])
                or np.isnan(z_values[row + 1, col + 1])
            ):
                continue
            faces.append([p1, p2, p3])
            faces.append([p2, p4, p3])

    finite_values = z_values[np.isfinite(z_values)]
    if finite_values.size == 0:
        raise EquationValidationError("Expression produced no finite values in the selected range.")

    return {
        "x_values": xs.tolist(),
        "y_values": ys.tolist(),
        "z_values": z_values.tolist(),
        "faces": faces,
        "parameter_defaults": params,
        "detected_parameters": compiled.parameter_names,
        "stats": {
            "z_min": float(np.min(finite_values)),
            "z_max": float(np.max(finite_values)),
            "z_mean": float(np.mean(finite_values)),
        },
        "expression_latex": sp.latex(compiled.expression),
    }


def tangent_plane(payload: TangentPlaneRequest) -> dict[str, object]:
    compiled = _safe_lambdify_2d(payload.expression)
    params = _default_parameter_map(compiled.parameter_names, payload.parameters)
    x, y = sp.symbols("x y", real=True)
    fx_expr = sp.diff(compiled.expression, x)
    fy_expr = sp.diff(compiled.expression, y)

    fx_fn = sp.lambdify((x, y, *[sp.Symbol(name) for name in compiled.parameter_names]), fx_expr, modules="numpy")
    fy_fn = sp.lambdify((x, y, *[sp.Symbol(name) for name in compiled.parameter_names]), fy_expr, modules="numpy")
    param_values = [params[name] for name in compiled.parameter_names]

    z0 = _to_float(compiled.function(payload.point_x, payload.point_y, *param_values))
    fx0 = _to_float(fx_fn(payload.point_x, payload.point_y, *param_values))
    fy0 = _to_float(fy_fn(payload.point_x, payload.point_y, *param_values))

    if not all(np.isfinite(v) for v in (z0, fx0, fy0)):
        raise EquationValidationError("Tangent plane is undefined at the selected point.")

    xs = np.linspace(payload.point_x - payload.patch_size, payload.point_x + payload.patch_size, 18)
    ys = np.linspace(payload.point_y - payload.patch_size, payload.point_y + payload.patch_size, 18)
    grid_x, grid_y = np.meshgrid(xs, ys, indexing="xy")
    grid_z = z0 + fx0 * (grid_x - payload.point_x) + fy0 * (grid_y - payload.point_y)

    plane_expr = z0 + fx0 * (x - payload.point_x) + fy0 * (y - payload.point_y)
    return {
        "point": {"x": payload.point_x, "y": payload.point_y, "z": z0},
        "partials": {"fx": fx0, "fy": fy0},
        "normal_vector": [-fx0, -fy0, 1.0],
        "tangent_vectors": [[1.0, 0.0, fx0], [0.0, 1.0, fy0]],
        "x_values": xs.tolist(),
        "y_values": ys.tolist(),
        "z_values": grid_z.tolist(),
        "plane_equation_text": f"z = {z0:.5f} + {fx0:.5f}(x - {payload.point_x:.5f}) + {fy0:.5f}(y - {payload.point_y:.5f})",
        "plane_equation_latex": f"z = {sp.latex(sp.N(plane_expr, 6))}",
    }


def gradient_flow(payload: GradientFlowRequest) -> dict[str, object]:
    compiled = _safe_lambdify_2d(payload.expression)
    params = _default_parameter_map(compiled.parameter_names, payload.parameters)
    x, y = sp.symbols("x y", real=True)
    gx_expr = sp.diff(compiled.expression, x)
    gy_expr = sp.diff(compiled.expression, y)

    param_symbols = [sp.Symbol(name) for name in compiled.parameter_names]
    gx_fn = sp.lambdify((x, y, *param_symbols), gx_expr, modules="numpy")
    gy_fn = sp.lambdify((x, y, *param_symbols), gy_expr, modules="numpy")
    param_values = [params[name] for name in compiled.parameter_names]

    xs = _linspace(payload.x_range, payload.field_density)
    ys = _linspace(payload.y_range, payload.field_density)
    grid_x, grid_y = np.meshgrid(xs, ys, indexing="xy")

    with np.errstate(all="ignore"):
        gx = np.asarray(gx_fn(grid_x, grid_y, *param_values), dtype=np.float64)
        gy = np.asarray(gy_fn(grid_x, grid_y, *param_values), dtype=np.float64)

    arrows: list[dict[str, float]] = []
    for row in range(grid_x.shape[0]):
        for col in range(grid_x.shape[1]):
            vx = float(gx[row, col])
            vy = float(gy[row, col])
            if not (math.isfinite(vx) and math.isfinite(vy)):
                continue
            arrows.append(
                {
                    "x": float(grid_x[row, col]),
                    "y": float(grid_y[row, col]),
                    "vx": vx,
                    "vy": vy,
                    "magnitude": float(math.hypot(vx, vy)),
                }
            )

    seed_count = max(4, min(12, payload.field_density // 2))
    seed_x = np.linspace(payload.x_range.min, payload.x_range.max, seed_count)
    seed_y = np.linspace(payload.y_range.min, payload.y_range.max, seed_count)
    dt = 0.03 * payload.speed
    sign = 1.0 if payload.mode == "ascent" else -1.0

    trails: list[list[list[float]]] = []
    for sx in seed_x:
        for sy in seed_y:
            x_curr = float(sx)
            y_curr = float(sy)
            path: list[list[float]] = []
            for _ in range(payload.steps):
                gx_curr = _to_float(gx_fn(x_curr, y_curr, *param_values))
                gy_curr = _to_float(gy_fn(x_curr, y_curr, *param_values))
                if not (math.isfinite(gx_curr) and math.isfinite(gy_curr)):
                    break
                x_curr += sign * dt * gx_curr
                y_curr += sign * dt * gy_curr
                if (
                    x_curr < payload.x_range.min
                    or x_curr > payload.x_range.max
                    or y_curr < payload.y_range.min
                    or y_curr > payload.y_range.max
                ):
                    break
                z_curr = _to_float(compiled.function(x_curr, y_curr, *param_values))
                if not math.isfinite(z_curr):
                    break
                path.append([x_curr, y_curr, z_curr])
            if len(path) > 2:
                trails.append(path)

    return {
        "arrows": arrows,
        "trails": trails,
        "gradient_latex": [sp.latex(gx_expr), sp.latex(gy_expr)],
        "mode": payload.mode,
    }


def critical_points(payload: CriticalPointRequest) -> dict[str, object]:
    compiled = _safe_lambdify_2d(payload.expression)
    params = _default_parameter_map(compiled.parameter_names, payload.parameters)
    x, y = sp.symbols("x y", real=True)
    fx_expr = sp.diff(compiled.expression, x)
    fy_expr = sp.diff(compiled.expression, y)
    fxx_expr = sp.diff(fx_expr, x)
    fyy_expr = sp.diff(fy_expr, y)
    fxy_expr = sp.diff(fx_expr, y)

    param_symbols = [sp.Symbol(name, real=True) for name in compiled.parameter_names]
    substitutions = {sp.Symbol(name, real=True): value for name, value in params.items()}

    def _classify(xv: float, yv: float) -> dict[str, object]:
        local_subs = substitutions | {x: xv, y: yv}
        z_val = _to_float(compiled.expression.subs(local_subs).evalf())
        fxx_val = _to_float(fxx_expr.subs(local_subs).evalf())
        fyy_val = _to_float(fyy_expr.subs(local_subs).evalf())
        fxy_val = _to_float(fxy_expr.subs(local_subs).evalf())
        determinant = fxx_val * fyy_val - fxy_val**2
        eps = 1e-7
        if determinant > eps and fxx_val > eps:
            point_type = "local_minimum"
        elif determinant > eps and fxx_val < -eps:
            point_type = "local_maximum"
        elif determinant < -eps:
            point_type = "saddle_point"
        else:
            point_type = "inconclusive"

        return {
            "x": xv,
            "y": yv,
            "z": z_val,
            "type": point_type,
            "hessian_determinant": determinant,
            "f_xx": fxx_val,
            "f_yy": fyy_val,
            "f_xy": fxy_val,
        }

    points: list[dict[str, object]] = []
    solved = []
    try:
        solved = sp.solve((fx_expr, fy_expr), (x, y), dict=True)
    except Exception:
        solved = []

    for item in solved:
        x_sol = complex(item.get(x, 0))
        y_sol = complex(item.get(y, 0))
        if abs(x_sol.imag) > 1e-8 or abs(y_sol.imag) > 1e-8:
            continue
        xr = float(x_sol.real)
        yr = float(y_sol.real)
        if (
            payload.x_range.min <= xr <= payload.x_range.max
            and payload.y_range.min <= yr <= payload.y_range.max
        ):
            points.append(_classify(xr, yr))

    if not points:
        seeds_x = np.linspace(payload.x_range.min, payload.x_range.max, payload.search_grid)
        seeds_y = np.linspace(payload.y_range.min, payload.y_range.max, payload.search_grid)
        for sx in seeds_x:
            for sy in seeds_y:
                try:
                    candidate = sp.nsolve(
                        (
                            fx_expr.subs(substitutions),
                            fy_expr.subs(substitutions),
                        ),
                        (x, y),
                        (float(sx), float(sy)),
                        tol=1e-12,
                        maxsteps=50,
                        verify=False,
                    )
                    xr = float(np.real(candidate[0]))
                    yr = float(np.real(candidate[1]))
                except Exception:
                    continue
                if (
                    payload.x_range.min <= xr <= payload.x_range.max
                    and payload.y_range.min <= yr <= payload.y_range.max
                ):
                    points.append(_classify(xr, yr))

    deduped: list[dict[str, object]] = []
    seen: set[tuple[int, int]] = set()
    for point in points:
        key = (round(float(point["x"]) * 10000), round(float(point["y"]) * 10000))
        if key in seen:
            continue
        seen.add(key)
        deduped.append(point)

    return {
        "points": deduped,
        "gradient_latex": [sp.latex(fx_expr), sp.latex(fy_expr)],
        "hessian_latex": [
            [sp.latex(fxx_expr), sp.latex(fxy_expr)],
            [sp.latex(fxy_expr), sp.latex(fyy_expr)],
        ],
    }


def _integrate_field(
    vx_fn: Callable[..., object],
    vy_fn: Callable[..., object],
    x0: float,
    y0: float,
    step_count: int,
    x_range: NumericRange,
    y_range: NumericRange,
    param_values: list[float],
    dt: float,
) -> list[list[float]]:
    path: list[list[float]] = []
    x_curr, y_curr = x0, y0
    for _ in range(step_count):
        vx = _to_float(vx_fn(x_curr, y_curr, *param_values))
        vy = _to_float(vy_fn(x_curr, y_curr, *param_values))
        if not (math.isfinite(vx) and math.isfinite(vy)):
            break
        x_curr += dt * vx
        y_curr += dt * vy
        if not (x_range.min <= x_curr <= x_range.max and y_range.min <= y_curr <= y_range.max):
            break
        path.append([x_curr, y_curr])
    return path


def vector_field(payload: VectorFieldRequest) -> dict[str, object]:
    fx_expr, _, fx_params = parse_math_expression(payload.fx_expression)
    fy_expr, _, fy_params = parse_math_expression(payload.fy_expression)
    parameters = sorted(set(fx_params + fy_params))
    params = _default_parameter_map(parameters, payload.parameters)
    param_symbols = [sp.Symbol(name, real=True) for name in parameters]
    param_values = [params[name] for name in parameters]

    x, y = sp.symbols("x y", real=True)
    fx_fn = sp.lambdify((x, y, *param_symbols), fx_expr, modules="numpy")
    fy_fn = sp.lambdify((x, y, *param_symbols), fy_expr, modules="numpy")

    divergence_expr = sp.diff(fx_expr, x) + sp.diff(fy_expr, y)
    curl_expr = sp.diff(fy_expr, x) - sp.diff(fx_expr, y)
    div_fn = sp.lambdify((x, y, *param_symbols), divergence_expr, modules="numpy")
    curl_fn = sp.lambdify((x, y, *param_symbols), curl_expr, modules="numpy")

    xs = _linspace(payload.x_range, payload.density)
    ys = _linspace(payload.y_range, payload.density)
    grid_x, grid_y = np.meshgrid(xs, ys, indexing="xy")
    with np.errstate(all="ignore"):
        fx_values = np.asarray(fx_fn(grid_x, grid_y, *param_values), dtype=np.float64)
        fy_values = np.asarray(fy_fn(grid_x, grid_y, *param_values), dtype=np.float64)
        div_values = np.asarray(div_fn(grid_x, grid_y, *param_values), dtype=np.float64)
        curl_values = np.asarray(curl_fn(grid_x, grid_y, *param_values), dtype=np.float64)

    arrows: list[dict[str, float]] = []
    for row in range(grid_x.shape[0]):
        for col in range(grid_x.shape[1]):
            vx = float(fx_values[row, col])
            vy = float(fy_values[row, col])
            if not (math.isfinite(vx) and math.isfinite(vy)):
                continue
            arrows.append(
                {
                    "x": float(grid_x[row, col]),
                    "y": float(grid_y[row, col]),
                    "vx": vx,
                    "vy": vy,
                    "magnitude": float(math.hypot(vx, vy)),
                }
            )

    seed_count = max(4, min(10, payload.density // 2))
    seed_x = np.linspace(payload.x_range.min, payload.x_range.max, seed_count)
    seed_y = np.linspace(payload.y_range.min, payload.y_range.max, seed_count)
    streamlines: list[list[list[float]]] = []
    for sx in seed_x:
        for sy in seed_y:
            path = _integrate_field(
                fx_fn,
                fy_fn,
                float(sx),
                float(sy),
                payload.streamline_steps,
                payload.x_range,
                payload.y_range,
                param_values,
                dt=0.04,
            )
            if len(path) > 3:
                streamlines.append(path)

    magnitude = np.sqrt(fx_values**2 + fy_values**2)
    return {
        "x_values": xs.tolist(),
        "y_values": ys.tolist(),
        "magnitude": magnitude.tolist(),
        "divergence": div_values.tolist(),
        "curl": curl_values.tolist(),
        "arrows": arrows,
        "streamlines": streamlines,
        "divergence_latex": sp.latex(divergence_expr),
        "curl_latex": sp.latex(curl_expr),
    }


def coordinate_transform(payload: CoordinateTransformRequest) -> dict[str, object]:
    values = payload.values
    mode = payload.mode
    if mode in {"cartesian_to_polar", "polar_to_cartesian"} and len(values) != 2:
        raise EquationValidationError("This transform expects exactly 2 values.")
    if mode not in {"cartesian_to_polar", "polar_to_cartesian"} and len(values) != 3:
        raise EquationValidationError("This transform expects exactly 3 values.")

    if mode == "cartesian_to_polar":
        x, y = values
        transformed = [math.hypot(x, y), math.atan2(y, x)]
        labels = ["r", "theta"]
    elif mode == "polar_to_cartesian":
        r, theta = values
        transformed = [r * math.cos(theta), r * math.sin(theta)]
        labels = ["x", "y"]
    elif mode == "cartesian_to_cylindrical":
        x, y, z = values
        transformed = [math.hypot(x, y), math.atan2(y, x), z]
        labels = ["rho", "theta", "z"]
    elif mode == "cylindrical_to_cartesian":
        rho, theta, z = values
        transformed = [rho * math.cos(theta), rho * math.sin(theta), z]
        labels = ["x", "y", "z"]
    elif mode == "cartesian_to_spherical":
        x, y, z = values
        r = math.sqrt(x**2 + y**2 + z**2)
        theta = math.atan2(y, x)
        phi = math.acos(z / r) if r > 1e-10 else 0.0
        transformed = [r, theta, phi]
        labels = ["r", "theta", "phi"]
    else:
        r, theta, phi = values
        transformed = [
            r * math.sin(phi) * math.cos(theta),
            r * math.sin(phi) * math.sin(theta),
            r * math.cos(phi),
        ]
        labels = ["x", "y", "z"]

    interpolation_frames: list[list[float]] = []
    for idx in range(payload.interpolation_steps + 1):
        t = idx / payload.interpolation_steps
        frame = []
        max_len = max(len(values), len(transformed))
        for i in range(max_len):
            start = values[i] if i < len(values) else 0.0
            end = transformed[i] if i < len(transformed) else 0.0
            frame.append((1 - t) * start + t * end)
        interpolation_frames.append(frame)

    grid_points: list[list[float]] = []
    n = payload.grid_resolution
    axis = np.linspace(-2.0, 2.0, n)
    if "polar" in mode:
        for xv in axis:
            for yv in axis:
                r = math.hypot(xv, yv)
                theta = math.atan2(yv, xv)
                grid_points.append([xv, yv, r, theta])
    else:
        for xv in axis:
            for yv in axis:
                for zv in axis[:: max(1, n // 8)]:
                    rho = math.hypot(xv, yv)
                    theta = math.atan2(yv, xv)
                    r = math.sqrt(xv**2 + yv**2 + zv**2)
                    phi = math.acos(zv / r) if r > 1e-10 else 0.0
                    grid_points.append([xv, yv, zv, rho, theta, r, phi])

    return {
        "mode": mode,
        "input_values": values,
        "output_values": transformed,
        "output_labels": labels,
        "interpolation_frames": interpolation_frames,
        "grid_points": grid_points,
    }


def double_integral(payload: DoubleIntegralRequest) -> dict[str, object]:
    compiled = _safe_lambdify_2d(payload.expression)
    params = _default_parameter_map(compiled.parameter_names, payload.parameters)
    param_values = [params[name] for name in compiled.parameter_names]

    xs = _linspace(payload.x_range, payload.density + 1)
    ys = _linspace(payload.y_range, payload.density + 1)
    dx = xs[1] - xs[0]
    dy = ys[1] - ys[0]
    centers_x = (xs[:-1] + xs[1:]) / 2.0
    centers_y = (ys[:-1] + ys[1:]) / 2.0
    grid_x, grid_y = np.meshgrid(centers_x, centers_y, indexing="xy")
    with np.errstate(all="ignore"):
        fvals = np.asarray(compiled.function(grid_x, grid_y, *param_values), dtype=np.float64)
    fvals = np.nan_to_num(fvals, nan=0.0, posinf=0.0, neginf=0.0)
    approx = float(np.sum(fvals) * dx * dy)

    bars: list[dict[str, float]] = []
    cap = 1400
    for row in range(fvals.shape[0]):
        for col in range(fvals.shape[1]):
            if len(bars) >= cap:
                break
            bars.append(
                {
                    "x": float(grid_x[row, col]),
                    "y": float(grid_y[row, col]),
                    "z": float(fvals[row, col]),
                    "dx": float(dx),
                    "dy": float(dy),
                }
            )
        if len(bars) >= cap:
            break

    x, y = sp.symbols("x y", real=True)
    exact: float | None = None
    try:
        expr_integrated = sp.integrate(
            compiled.expression,
            (x, payload.x_range.min, payload.x_range.max),
            (y, payload.y_range.min, payload.y_range.max),
        )
        exact = _to_float(expr_integrated.evalf())
    except Exception:
        exact = None

    return {
        "approximation": approx,
        "exact_value": exact,
        "riemann_bars": bars,
        "density": payload.density,
        "cell_area": float(dx * dy),
    }


def triple_integral(payload: TripleIntegralRequest) -> dict[str, object]:
    expr, _, parameter_names = parse_math_expression(payload.expression)
    params = _default_parameter_map(parameter_names, payload.parameters)
    x, y, z = sp.symbols("x y z", real=True)
    param_symbols = [sp.Symbol(name, real=True) for name in parameter_names]
    fn = sp.lambdify((x, y, z, *param_symbols), expr, modules="numpy")
    param_values = [params[name] for name in parameter_names]

    xs = np.linspace(payload.x_range.min, payload.x_range.max, payload.density + 1)
    ys = np.linspace(payload.y_range.min, payload.y_range.max, payload.density + 1)
    zs = np.linspace(payload.z_range.min, payload.z_range.max, payload.density + 1)
    dx, dy, dz = xs[1] - xs[0], ys[1] - ys[0], zs[1] - zs[0]
    cx = (xs[:-1] + xs[1:]) / 2.0
    cy = (ys[:-1] + ys[1:]) / 2.0
    cz = (zs[:-1] + zs[1:]) / 2.0
    gx, gy, gz = np.meshgrid(cx, cy, cz, indexing="xy")
    with np.errstate(all="ignore"):
        values = np.asarray(fn(gx, gy, gz, *param_values), dtype=np.float64)
    values = np.nan_to_num(values, nan=0.0, posinf=0.0, neginf=0.0)
    approx = float(np.sum(values) * dx * dy * dz)

    layers: list[dict[str, object]] = []
    for k in range(values.shape[2]):
        layer_volume = float(np.sum(values[:, :, k]) * dx * dy * dz)
        layers.append({"z": float(cz[k]), "volume_slice": layer_volume})

    exact: float | None = None
    try:
        exact_expr = sp.integrate(
            expr,
            (x, payload.x_range.min, payload.x_range.max),
            (y, payload.y_range.min, payload.y_range.max),
            (z, payload.z_range.min, payload.z_range.max),
        )
        exact = _to_float(exact_expr.evalf())
    except Exception:
        exact = None

    return {
        "approximation": approx,
        "exact_value": exact,
        "layer_slices": layers,
        "cell_volume": float(dx * dy * dz),
        "density": payload.density,
    }

