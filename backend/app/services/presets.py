def gallery_presets() -> dict[str, object]:
    return {
        "surface_presets": [
            {
                "name": "Paraboloid",
                "expression": "x^2 + y^2",
                "description": "Classic bowl with a global minimum at the origin.",
            },
            {
                "name": "Saddle",
                "expression": "x^2 - y^2",
                "description": "Canonical saddle surface with mixed curvature.",
            },
            {
                "name": "Monkey Saddle",
                "expression": "x^3 - 3*x*y^2",
                "description": "Higher-order saddle with three descending valleys.",
            },
            {
                "name": "Wave Interference",
                "expression": "sin(x)*cos(y)",
                "description": "Oscillatory wave lattice with periodic extrema.",
            },
            {
                "name": "Gaussian Bump",
                "expression": "exp(-(x^2 + y^2))",
                "description": "Smooth radial peak with rapid decay.",
            },
            {
                "name": "Parametric Blend",
                "expression": "a*sin(x) + b*cos(y)",
                "description": "Parameter-controlled sinusoidal superposition.",
            },
        ],
        "vector_field_presets": [
            {"name": "Rotation", "fx_expression": "-y", "fy_expression": "x"},
            {"name": "Sink", "fx_expression": "-x", "fy_expression": "-y"},
            {"name": "Source", "fx_expression": "x", "fy_expression": "y"},
            {"name": "Saddle Flow", "fx_expression": "x", "fy_expression": "-y"},
            {"name": "Spiral", "fx_expression": "-y + 0.2*x", "fy_expression": "x + 0.2*y"},
        ],
    }

