import { BlockMath } from "react-katex";
import type { FormulaResponse } from "../../types/math";

type Props = {
  formula: FormulaResponse | null;
};

export function FormulaPanel({ formula }: Props) {
  if (!formula) {
    return <div className="glass-panel-premium flex h-full items-center justify-center rounded-2xl text-sm text-slate-400">Formula engine output will appear here.</div>;
  }

  return (
    <div className="glass-panel-premium soft-scrollbar h-full overflow-y-auto rounded-2xl p-4">
      <h3 className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-300">Symbolic Engine</h3>

      <div className="math-card mb-3">
        <p className="mb-1 text-xs text-cyan-200">Expression</p>
        <BlockMath math={`f(x,y) = ${formula.expression_latex}`} />
      </div>

      <div className="math-card mb-3">
        <p className="mb-1 text-xs text-cyan-200">Gradient</p>
        <BlockMath math={`\\nabla f = \\left[${formula.gradient_latex[0]},\\ ${formula.gradient_latex[1]}\\right]`} />
      </div>

      <div className="math-card mb-3">
        <p className="mb-1 text-xs text-cyan-200">Hessian</p>
        <BlockMath
          math={`H_f = \\begin{bmatrix}${formula.hessian_latex[0][0]} & ${formula.hessian_latex[0][1]} \\\\ ${formula.hessian_latex[1][0]} & ${formula.hessian_latex[1][1]}\\end{bmatrix}`}
        />
      </div>

      <div className="math-card">
        <p className="mb-1 text-xs text-cyan-200">Gradient Norm Squared</p>
        <BlockMath math={`\\|\\nabla f\\|^2 = ${formula.gradient_norm_squared_latex}`} />
      </div>
    </div>
  );
}
