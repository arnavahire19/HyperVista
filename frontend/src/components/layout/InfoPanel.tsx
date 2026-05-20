import { motion, useDragControls } from "framer-motion";
import { BlockMath } from "react-katex";
import { Activity, Bot, Milestone, Sigma } from "lucide-react";
import type { ReactNode } from "react";

import type {
  CriticalPointResponse,
  FormulaResponse,
  SurfaceMeshResponse,
  TangentPlaneResponse
} from "../../types/math";

type Props = {
  mesh: SurfaceMeshResponse | null;
  tangentPlane: TangentPlaneResponse | null;
  criticalPoints: CriticalPointResponse | null;
  formula: FormulaResponse | null;
  error: string | null;
};

function ConsoleCard({
  title,
  icon,
  children
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-slate-950/45 p-3 shadow-soft">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-cyan-200">{icon}</span>
        <p className="panel-title">{title}</p>
      </div>
      {children}
    </section>
  );
}

export function InfoPanel({ mesh, tangentPlane, criticalPoints, formula, error }: Props) {
  const dragControls = useDragControls();

  return (
    <motion.section
      drag
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      dragElastic={0.02}
      className="glass-panel-premium soft-scrollbar h-full min-h-0 overflow-y-auto overscroll-y-contain rounded-2xl p-3"
    >
      <div
        className="mb-3 flex cursor-grab items-center justify-between px-1 active:cursor-grabbing"
        onPointerDown={(event) => dragControls.start(event)}
      >
        <h3 className="panel-title">Research Inspector</h3>
        <span className="rounded-full border border-violet-300/25 bg-violet-300/10 px-2 py-1 text-[10px] text-violet-100">
          LIVE DERIVATIONS
        </span>
      </div>

      <div className="space-y-3">
        {error ? (
          <div className="rounded-xl border border-rose-300/30 bg-rose-400/10 p-2 text-xs text-rose-100">{error}</div>
        ) : null}

        {mesh ? (
          <ConsoleCard title="Surface Diagnostics" icon={<Activity size={14} />}>
            <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300">
              <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                <p className="text-[10px] uppercase text-slate-400">z min</p>
                <p className="text-cyan-100">{mesh.stats.z_min.toFixed(4)}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                <p className="text-[10px] uppercase text-slate-400">z max</p>
                <p className="text-cyan-100">{mesh.stats.z_max.toFixed(4)}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                <p className="text-[10px] uppercase text-slate-400">z mean</p>
                <p className="text-cyan-100">{mesh.stats.z_mean.toFixed(4)}</p>
              </div>
            </div>
            <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2 py-1 text-xs">
              <BlockMath math={`f(x,y)=${mesh.expression_latex}`} />
            </div>
          </ConsoleCard>
        ) : null}

        {formula ? (
          <ConsoleCard title="Symbolic Engine" icon={<Sigma size={14} />}>
            <div className="space-y-2 rounded-lg border border-white/10 bg-black/25 p-2 text-xs">
              <BlockMath math={`\\nabla f = \\left[${formula.gradient_latex[0]},\\ ${formula.gradient_latex[1]}\\right]`} />
              <BlockMath
                math={`H_f = \\begin{bmatrix}${formula.hessian_latex[0][0]} & ${formula.hessian_latex[0][1]} \\\\ ${formula.hessian_latex[1][0]} & ${formula.hessian_latex[1][1]}\\end{bmatrix}`}
              />
            </div>
          </ConsoleCard>
        ) : null}

        {tangentPlane ? (
          <ConsoleCard title="Local Linearization" icon={<Bot size={14} />}>
            <p className="mb-2 text-xs text-slate-300">{tangentPlane.plane_equation_text}</p>
            <div className="rounded-lg border border-white/10 bg-black/25 px-2 py-1 text-xs">
              <BlockMath math={tangentPlane.plane_equation_latex} />
            </div>
          </ConsoleCard>
        ) : null}

        {criticalPoints ? (
          <ConsoleCard title={`Critical Point Set (${criticalPoints.points.length})`} icon={<Milestone size={14} />}>
            <div className="max-h-44 space-y-2 overflow-auto soft-scrollbar pr-1 text-xs">
              {criticalPoints.points.length > 0 ? (
                criticalPoints.points.map((point, idx) => (
                  <div key={`${point.x}-${point.y}-${idx}`} className="rounded-lg border border-white/10 bg-black/25 p-2">
                    <p className="text-cyan-100">
                      ({point.x.toFixed(3)}, {point.y.toFixed(3)}, {point.z.toFixed(3)})
                    </p>
                    <p className="text-slate-300">{point.type.replace("_", " ")}</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-400">No finite critical points in current domain.</p>
              )}
            </div>
          </ConsoleCard>
        ) : null}

      </div>
    </motion.section>
  );
}
