import re
from typing import Iterable

import sympy as sp
from sympy.parsing.sympy_parser import (
    convert_xor,
    implicit_multiplication_application,
    parse_expr,
    standard_transformations,
)


_SAFE_PATTERN = re.compile(r"^[A-Za-z0-9_+\-*/^().,\s]+$")
_BLOCKLIST = {
    "__",
    "import",
    "eval",
    "exec",
    "lambda",
    "globals",
    "locals",
    "open",
    "os.",
    "sys.",
    ";",
}

_BASE_VARIABLES = ("x", "y", "z", "u", "v", "w", "t")
_BASE_PARAMETERS = ("a", "b", "c", "d", "e", "f", "g", "h", "k", "m", "n")

_FUNCTIONS: dict[str, object] = {
    "sin": sp.sin,
    "cos": sp.cos,
    "tan": sp.tan,
    "asin": sp.asin,
    "acos": sp.acos,
    "atan": sp.atan,
    "sinh": sp.sinh,
    "cosh": sp.cosh,
    "tanh": sp.tanh,
    "exp": sp.exp,
    "log": sp.log,
    "sqrt": sp.sqrt,
    "abs": sp.Abs,
    "Abs": sp.Abs,
    "pi": sp.pi,
    "E": sp.E,
}

_TRANSFORMS = standard_transformations + (
    implicit_multiplication_application,
    convert_xor,
)


class EquationValidationError(ValueError):
    pass


def _build_symbol_table(extra_symbols: Iterable[str] | None = None) -> dict[str, object]:
    symbols = set(_BASE_VARIABLES) | set(_BASE_PARAMETERS)
    if extra_symbols:
        symbols |= set(extra_symbols)
    symbol_table: dict[str, object] = dict(_FUNCTIONS)
    for name in symbols:
        symbol_table[name] = sp.Symbol(name, real=True)
    return symbol_table


def validate_expression_safety(expression: str) -> str:
    raw = expression.strip()
    if not raw:
        raise EquationValidationError("Expression cannot be empty.")
    lowered = raw.lower()
    if any(token in lowered for token in _BLOCKLIST):
        raise EquationValidationError("Expression contains unsafe token(s).")
    if not _SAFE_PATTERN.fullmatch(raw):
        raise EquationValidationError("Expression contains unsupported characters.")
    if len(raw) > 500:
        raise EquationValidationError("Expression is too long.")
    return raw


def parse_math_expression(
    expression: str,
    extra_symbols: Iterable[str] | None = None,
) -> tuple[sp.Expr, list[str], list[str]]:
    validated = validate_expression_safety(expression)
    symbol_table = _build_symbol_table(extra_symbols=extra_symbols)
    try:
        parsed = parse_expr(
            validated,
            local_dict=symbol_table,
            transformations=_TRANSFORMS,
            evaluate=False,
        )
    except Exception as exc:
        raise EquationValidationError(f"Failed to parse expression: {exc}") from exc

    free_symbol_names = sorted(sym.name for sym in parsed.free_symbols)
    valid_symbols = set(_BASE_VARIABLES) | set(_BASE_PARAMETERS)
    if extra_symbols:
        valid_symbols |= set(extra_symbols)
    invalid = [name for name in free_symbol_names if name not in valid_symbols]
    if invalid:
        raise EquationValidationError(f"Unsupported symbols: {', '.join(invalid)}")

    variables = [name for name in free_symbol_names if name in _BASE_VARIABLES]
    parameters = [name for name in free_symbol_names if name not in _BASE_VARIABLES]
    return sp.simplify(parsed), variables, parameters

