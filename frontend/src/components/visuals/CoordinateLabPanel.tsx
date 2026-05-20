import { useMemo } from "react";
import Plot from "react-plotly.js";
import type { CoordinateTransformResponse } from "../../types/math";

type Props = {
  data: CoordinateTransformResponse | null;
};

export function CoordinateLabPanel({ data }: Props) {
  const interpolation = useMemo(() => {
    if (!data) {
      return [];
    }
    return data.interpolation_frames.map((frame, idx) => ({
      step: idx,
      values: frame.map((x) => x.toFixed(3)).join(", ")
    }));
  }, [data]);

  if (!data) {
    return <div className="glass-panel-premium flex h-full items-center justify-center rounded-2xl text-sm text-slate-400">Coordinate transformation output will appear here.</div>;
  }

  const points = data.grid_points;
  const x = points.map((point) => point[0]);
  const y = points.map((point) => point[1]);
  const color = points.map((point) => point[2] ?? 0);

  return (
    <div className="grid h-full grid-cols-[1.5fr_1fr] gap-3">
      <div className="glass-panel-premium rounded-2xl p-2">
        <Plot
          style={{ width: "100%", height: "100%" }}
          useResizeHandler
          data={[
            {
              type: "scattergl",
              mode: "markers",
              x,
              y,
              marker: {
                size: 4,
                opacity: 0.75,
                color,
                colorscale: "Portland"
              }
            }
          ]}
          layout={{
            autosize: true,
            paper_bgcolor: "rgba(0,0,0,0)",
            plot_bgcolor: "rgba(6,12,25,0.55)",
            margin: { l: 38, r: 12, t: 26, b: 34 },
            font: { color: "#dfeaff", size: 11 },
            title: { text: `Mode: ${data.mode}`, font: { size: 12, color: "#b9d9ff" } },
            xaxis: { gridcolor: "rgba(255,255,255,0.07)" },
            yaxis: { gridcolor: "rgba(255,255,255,0.07)" }
          }}
          config={{ displayModeBar: false }}
        />
      </div>
      <div className="glass-panel-premium soft-scrollbar rounded-2xl p-3">
        <h3 className="mb-2 text-xs uppercase tracking-[0.2em] text-slate-300">Transformation</h3>
        <p className="text-sm text-cyan-100">
          Input: [{data.input_values.map((v) => v.toFixed(3)).join(", ")}]
        </p>
        <p className="mb-3 text-sm text-violet-100">
          Output: [{data.output_values.map((v) => v.toFixed(3)).join(", ")}]
        </p>

        <div className="space-y-1 text-xs text-slate-300">
          {interpolation.slice(0, 12).map((item) => (
            <div key={item.step} className="rounded border border-white/10 bg-black/20 p-2">
              <span className="mr-1 text-cyan-200">step {item.step}:</span>
              {item.values}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
