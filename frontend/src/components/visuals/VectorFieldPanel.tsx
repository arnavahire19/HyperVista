import { memo, useMemo } from "react";
import Plot from "react-plotly.js";
import type { VectorFieldResponse } from "../../types/math";

type Props = {
  data: VectorFieldResponse | null;
};

export const VectorFieldPanel = memo(function VectorFieldPanel({ data }: Props) {
  if (!data) {
    return <div className="glass-panel-premium flex h-full items-center justify-center rounded-2xl text-sm text-slate-400">Vector field output will appear here.</div>;
  }

  const { qx, qy, streamX, streamY } = useMemo(() => {
    const qxPoints: (number | null)[] = [];
    const qyPoints: (number | null)[] = [];
    const scale = 0.16;
    for (const arrow of data.arrows) {
      qxPoints.push(arrow.x, arrow.x + arrow.vx * scale, null);
      qyPoints.push(arrow.y, arrow.y + arrow.vy * scale, null);
    }

    const streamXPoints: (number | null)[] = [];
    const streamYPoints: (number | null)[] = [];
    for (const line of data.streamlines.slice(0, 120)) {
      for (const point of line) {
        streamXPoints.push(point[0]);
        streamYPoints.push(point[1]);
      }
      streamXPoints.push(null);
      streamYPoints.push(null);
    }
    return { qx: qxPoints, qy: qyPoints, streamX: streamXPoints, streamY: streamYPoints };
  }, [data]);

  return (
    <div className="glass-panel-premium h-full rounded-2xl p-2">
      <Plot
        style={{ width: "100%", height: "100%" }}
        useResizeHandler
        data={[
          {
            type: "heatmap",
            x: data.x_values,
            y: data.y_values,
            z: data.magnitude,
            colorscale: "Turbo",
            opacity: 0.78,
            showscale: true
          },
          {
            type: "scatter",
            mode: "lines",
            x: qx,
            y: qy,
            line: { color: "#9fe8ff", width: 1.2 },
            name: "Arrows"
          },
          {
            type: "scatter",
            mode: "lines",
            x: streamX,
            y: streamY,
            line: { color: "#ffd2ff", width: 1.05 },
            name: "Streamlines"
          }
        ]}
        layout={{
          autosize: true,
          paper_bgcolor: "rgba(0,0,0,0)",
          plot_bgcolor: "rgba(6,12,25,0.55)",
          margin: { l: 38, r: 12, t: 24, b: 34 },
          font: { color: "#dfeaff", size: 11 },
          title: {
            text: `Divergence: ${data.divergence_latex} | Curl: ${data.curl_latex}`,
            font: { size: 12, color: "#b9d9ff" }
          },
          xaxis: { gridcolor: "rgba(255,255,255,0.06)", zerolinecolor: "rgba(255,255,255,0.18)" },
          yaxis: { gridcolor: "rgba(255,255,255,0.06)", zerolinecolor: "rgba(255,255,255,0.18)" }
        }}
        config={{ displayModeBar: false }}
      />
    </div>
  );
});
