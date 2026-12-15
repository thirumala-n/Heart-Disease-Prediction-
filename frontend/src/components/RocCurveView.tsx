import type { RocPoint } from "../types";

interface RocCurveProps {
  auc: number | null;
  points: RocPoint[];
}

export const RocCurveView: React.FC<RocCurveProps> = ({ auc, points }) => {
  const width = 450;
  const height = 300;
  const padding = 45;

  const chartW = width - padding * 2;
  const chartH = height - padding * 2;

  // Coordinate transforms (fpr: 0->1 maps to padding -> width-padding, tpr: 0->1 maps to height-padding -> padding)
  const toX = (fpr: number) => padding + fpr * chartW;
  const toY = (tpr: number) => padding + chartH - tpr * chartH;

  // Sort points by FPR ascending
  const sortedPoints = [...points].sort((a, b) => a.fpr - b.fpr || a.tpr - b.tpr);

  // Generate SVG path string
  let pathD = `M ${toX(0)} ${toY(0)}`;
  sortedPoints.forEach((p) => {
    pathD += ` L ${toX(p.fpr)} ${toY(p.tpr)}`;
  });
  if (sortedPoints.length > 0) {
    const last = sortedPoints[sortedPoints.length - 1];
    if (last.fpr < 1 || last.tpr < 1) {
      pathD += ` L ${toX(1)} ${toY(1)}`;
    }
  }

  // Area under curve polygon string
  const areaD = `${pathD} L ${toX(1)} ${toY(0)} Z`;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", maxWidth: "480px", height: "auto", overflow: "visible" }}
      >
        <defs>
          <linearGradient id="rocGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0d9488" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#0d9488" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((val) => (
          <g key={val}>
            {/* Horizontal grid */}
            <line
              x1={padding}
              y1={toY(val)}
              x2={width - padding}
              y2={toY(val)}
              stroke="#e2e8f0"
              strokeDasharray="3,3"
            />
            {/* Vertical grid */}
            <line
              x1={toX(val)}
              y1={padding}
              x2={toX(val)}
              y2={height - padding}
              stroke="#e2e8f0"
              strokeDasharray="3,3"
            />
            {/* X axis labels */}
            <text
              x={toX(val)}
              y={height - padding + 16}
              textAnchor="middle"
              fontSize="10"
              fill="#64748b"
            >
              {val}
            </text>
            {/* Y axis labels */}
            <text
              x={padding - 8}
              y={toY(val) + 3}
              textAnchor="end"
              fontSize="10"
              fill="#64748b"
            >
              {val}
            </text>
          </g>
        ))}

        {/* Shaded Area */}
        <path d={areaD} fill="url(#rocGradient)" />

        {/* Chance diagonal line (AUC = 0.50) */}
        <line
          x1={toX(0)}
          y1={toY(0)}
          x2={toX(1)}
          y2={toY(1)}
          stroke="#94a3b8"
          strokeWidth="1.5"
          strokeDasharray="5,5"
        />

        {/* Actual Model ROC curve */}
        <path
          d={pathD}
          fill="none"
          stroke="#0d9488"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {sortedPoints.map((pt, idx) => (
          <circle
            key={idx}
            cx={toX(pt.fpr)}
            cy={toY(pt.tpr)}
            r="3.5"
            fill="#ffffff"
            stroke="#0d9488"
            strokeWidth="1.5"
          >
            <title>{`FPR: ${pt.fpr}, TPR: ${pt.tpr}`}</title>
          </circle>
        ))}

        {/* Axis Titles */}
        <text
          x={width / 2}
          y={height - 8}
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="#334155"
        >
          False Positive Rate (1 - Specificity)
        </text>
        <text
          x={12}
          y={height / 2}
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="#334155"
          transform={`rotate(-90, 12, ${height / 2})`}
        >
          True Positive Rate (Sensitivity)
        </text>
      </svg>

      <div
        style={{
          marginTop: "8px",
          display: "flex",
          alignItems: "center",
          gap: "16px",
          fontSize: "0.82rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ width: "12px", height: "3px", backgroundColor: "#0d9488", display: "inline-block" }} />
          <span>Champion Model (AUC: <strong>{auc ? auc.toFixed(3) : "N/A"}</strong>)</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ width: "12px", height: "1px", borderTop: "2px dashed #94a3b8", display: "inline-block" }} />
          <span style={{ color: "#64748b" }}>Random Chance (0.50)</span>
        </div>
      </div>
    </div>
  );
};
