import { formatINR } from "../utils/format";

/**
 * Clean SVG Donut Chart with center summary and color legend.
 */
export function DonutChart({ segments = [], centerLabel, centerValue }) {
  const total = segments.reduce((sum, s) => sum + (Number(s.value) || 0), 0);
  const size = 148;
  const stroke = 18;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const nonZero = segments.filter((s) => Number(s.value) > 0);
  const { arcs } = nonZero.reduce(
    (acc, seg) => {
      const val = Number(seg.value) || 0;
      const fraction = total > 0 ? val / total : 0;
      const length = fraction * circumference;
      const offset = -acc.cumulative * circumference;
      return {
        cumulative: acc.cumulative + fraction,
        arcs: [...acc.arcs, { ...seg, length, offset }],
      };
    },
    { cumulative: 0, arcs: [] }
  );

  return (
    <div className="chart-donut-wrap">
      <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--bg-subtle)"
            strokeWidth={stroke}
          />
          <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            {arcs.map((seg) => (
              <circle
                key={seg.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={stroke}
                strokeDasharray={`${seg.length} ${circumference}`}
                strokeDashoffset={seg.offset}
                strokeLinecap={arcs.length === 1 ? "butt" : "round"}
              />
            ))}
          </g>
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "16px",
          }}
        >
          <div style={{ fontSize: "10.5px", fontWeight: 600, color: "var(--text-muted)" }}>
            {centerLabel}
          </div>
          <div
            className="tabular"
            style={{
              fontFamily: "var(--display)",
              fontSize: "17px",
              fontWeight: 800,
              color: "var(--text-primary)",
              marginTop: "2px",
            }}
          >
            {centerValue}
          </div>
        </div>
      </div>

      <div className="chart-legend">
        {segments.map((seg) => (
          <div key={seg.label} className="chart-legend-row">
            <div className="chart-legend-left">
              <span className="chart-dot" style={{ background: seg.color }} />
              <span>{seg.label}</span>
            </div>
            <strong className="tabular" style={{ color: "var(--text-primary)" }}>
              {seg.display ?? formatINR(seg.value)}
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Clean SVG Vertical Bar Chart for document or revenue comparisons.
 */
export function BarColumnChart({ bars = [], height = 185 }) {
  const maxVal = Math.max(...bars.map((b) => Number(b.value) || 0), 1);

  return (
    <div style={{ width: "100%" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${Math.max(bars.length, 1)}, minmax(0, 1fr))`,
          gap: "14px",
          alignItems: "end",
          height: `${height}px`,
          padding: "12px 6px 0",
        }}
      >
        {bars.map((bar) => {
          const val = Number(bar.value) || 0;
          const pct = Math.max(val > 0 ? 8 : 2, Math.round((val / maxVal) * 100));
          return (
            <div
              key={bar.label}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                height: "100%",
                gap: "6px",
              }}
            >
              <span
                className="tabular"
                style={{ fontSize: "11px", fontWeight: 600, color: "var(--text-secondary)" }}
              >
                {bar.shortValue ?? formatINR(val)}
              </span>
              <div
                style={{
                  width: "100%",
                  maxWidth: "46px",
                  height: `${pct}%`,
                  borderRadius: "8px 8px 3px 3px",
                  background: bar.gradient || "var(--primary)",
                  transition: "height 0.35s ease",
                }}
                title={`${bar.label}: ${formatINR(val)}`}
              />
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${Math.max(bars.length, 1)}, minmax(0, 1fr))`,
          gap: "14px",
          marginTop: "8px",
          textAlign: "center",
        }}
      >
        {bars.map((bar) => (
          <div
            key={bar.label}
            style={{
              fontSize: "11.5px",
              fontWeight: 600,
              color: "var(--text-muted)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {bar.label}
          </div>
        ))}
      </div>
    </div>
  );
}
