import sympy as sp

from app.services.parser import parse_math_expression


def symbolic_formula_analysis(expression: str) -> dict[str, object]:
    expr, variables, parameters = parse_math_expression(expression)

    x, y = sp.symbols("x y", real=True)
    gradient = [sp.diff(expr, x), sp.diff(expr, y)]
    hessian = sp.hessian(expr, (x, y))

    return {
        "expression_latex": sp.latex(expr),
        "variables": variables,
        "parameters": parameters,
        "gradient_latex": [sp.latex(component) for component in gradient],
        "hessian_latex": [
            [sp.latex(hessian[row, col]) for col in range(hessian.cols)]
            for row in range(hessian.rows)
        ],
        "gradient_norm_squared_latex": sp.latex(sp.expand(gradient[0] ** 2 + gradient[1] ** 2)),
    }

