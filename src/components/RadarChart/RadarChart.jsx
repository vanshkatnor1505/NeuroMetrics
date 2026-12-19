import { COGNITIVE_AXES } from "../../utils/cognitiveProfile";
import styles from "./RadarChart.module.css";

function polarToCartesian(cx, cy, radius, angleDeg) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
}

function RadarChart({ values = [], size = 280 }) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.36;
  const count = COGNITIVE_AXES.length;
  const step = 360 / count;

  const rings = [0.25, 0.5, 0.75, 1];

  const dataPoints = values.map((val, i) => {
    const r = (Math.min(val, 100) / 100) * maxR;
    return polarToCartesian(cx, cy, r, i * step);
  });

  const polygon = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className={styles.wrapper}>
      <svg viewBox={`0 0 ${size} ${size}`} className={styles.chart}>
        {rings.map((ring) => (
          <polygon
            key={ring}
            points={COGNITIVE_AXES.map((_, i) => {
              const p = polarToCartesian(cx, cy, maxR * ring, i * step);
              return `${p.x},${p.y}`;
            }).join(" ")}
            fill="none"
            stroke="rgba(0, 245, 255, 0.12)"
            strokeWidth="1"
          />
        ))}

        {COGNITIVE_AXES.map((axis, i) => {
          const end = polarToCartesian(cx, cy, maxR, i * step);
          const label = polarToCartesian(cx, cy, maxR + 28, i * step);
          return (
            <g key={axis.key}>
              <line
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke="rgba(0, 245, 255, 0.15)"
                strokeWidth="1"
              />
              <text
                x={label.x}
                y={label.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className={styles.label}
                fill={axis.color}
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        <polygon
          points={polygon}
          fill="rgba(0, 245, 255, 0.12)"
          stroke="#00f5ff"
          strokeWidth="2"
          className={styles.dataPolygon}
        />

        {dataPoints.map((p, i) => (
          <circle
            key={COGNITIVE_AXES[i].key}
            cx={p.x}
            cy={p.y}
            r="4"
            fill={COGNITIVE_AXES[i].color}
            className={styles.dot}
          />
        ))}
      </svg>
    </div>
  );
}

export default RadarChart;
