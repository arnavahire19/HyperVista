import Plot from "react-plotly.js";
import type { DoubleIntegralResponse, TripleIntegralResponse } from "../../types/math";

type Props = {
  doubleIntegral: DoubleIntegralResponse | null;
  tripleIntegral: TripleIntegralResponse | null;
};

export function IntegralPanel({ doubleIntegral, tripleIntegral }: Props) {
  return (
    <div className="grid h-full grid-cols-2 gap-3">
      <div className="glass-panel-premium rounded-2xl p-2">
        {!doubleIntegral ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">Double integral output will appear here.</div>
        ) : (
          <Plot
            style={{ width: "100%", height: "100%" }}
            useResizeHandler
            data={[
              {
                type: "scatter3d",
                mode: "markers",
                x: doubleIntegral.riemann_bars.map((v) => v.x),
                y: doubleIntegral.riemann_bars.map((v) => v.y),
                z: doubleIntegral.riemann_bars.map((v) => v.z),
                marker: {
                  size: 2.4,
                  opacity: 0.7,
                  color: doubleIntegral.riemann_bars.map((v) => v.z),
                  colorscale: "Viridis"
                },
                name: "Riemann cells"
              }
            ]}
            layout={{
              autosize: true,
              paper_bgcolor: "rgba(0,0,0,0)",
              scene: {
                bgcolor: "rgba(6,12,25,0.55)",
                xaxis: { backgroundcolor: "rgba(0,0,0,0)" },
                yaxis: { backgroundcolor: "rgba(0,0,0,0)" },
                zaxis: { backgroundcolor: "rgba(0,0,0,0)" }
              },
              margin: { l: 0, r: 0, t: 26, b: 0 },
              title: {
                text: `Double Integral Approx: ${doubleIntegral.approximation.toFixed(6)}${
                  doubleIntegral.exact_value !== null ? ` | Exact: ${doubleIntegral.exact_value.toFixed(6)}` : ""
                }`,
                font: { size: 12, color: "#b9d9ff" }
              }
            }}
            config={{ displayModeBar: false }}
          />
        )}
      </div>
      <div className="glass-panel-premium rounded-2xl p-2">
        {!tripleIntegral ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">Triple integral slicing output will appear here.</div>
        ) : (
          <Plot
            style={{ width: "100%", height: "100%" }}
            useResizeHandler
            data={[
              {
                type: "bar",
                x: tripleIntegral.layer_slices.map((slice) => slice.z),
                y: tripleIntegral.layer_slices.map((slice) => slice.volume_slice),
                marker: { color: "#97e4ff" },
                name: "Layer contribution"
              }
            ]}
            layout={{
              autosize: true,
              paper_bgcolor: "rgba(0,0,0,0)",
              plot_bgcolor: "rgba(6,12,25,0.55)",
              margin: { l: 36, r: 12, t: 26, b: 32 },
              font: { color: "#dfeaff", size: 11 },
              title: {
                text: `Triple Integral Approx: ${tripleIntegral.approximation.toFixed(6)}${
                  tripleIntegral.exact_value !== null ? ` | Exact: ${tripleIntegral.exact_value.toFixed(6)}` : ""
                }`,
                font: { size: 12, color: "#b9d9ff" }
              },
              xaxis: { title: { text: "z-slice" } },
              yaxis: { title: { text: "volume contribution" } }
            }}
            config={{ displayModeBar: false }}
          />
        )}
      </div>
    </div>
  );
}
