import { useState } from 'react';
import { DimensionRiskResult } from '../utils/riskCalculator';

interface HabitRadarChartProps {
  dimensions: DimensionRiskResult[];
}

export function HabitRadarChart({ dimensions }: HabitRadarChartProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const cx = 175;
  const cy = 155;
  const maxR = 100;
  const count = dimensions.length;

  const getPoint = (index: number, value0to100: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const radius = (Math.max(8, value0to100) / 100) * maxR;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  };

  const getLabelPoint = (index: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const radius = maxR + 24;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  };

  const userPolygonPoints = dimensions
    .map((d, idx) => {
      const pt = getPoint(idx, d.balanceScore);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const benchmarkPolygonPoints = dimensions
    .map((_, idx) => {
      const pt = getPoint(idx, 90);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const activeDim = dimensions[selectedIdx] ?? dimensions[0];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-mono text-slate-500 tracking-wide">
            BIỂU ĐỒ MẠNG NHỆN 7 TRỤ CỘT
          </p>
          <h3 className="text-lg font-semibold text-slate-900 mt-1">
            Độ Cân Bằng So Với Chuẩn WHO / UNEP
          </h3>
        </div>
        <div className="text-right text-xs text-slate-500 shrink-0">
          <div className="flex items-center justify-end gap-1.5">
            <span className="inline-block w-3 h-0.5 bg-teal-600" />
            <span>Hiện tại</span>
          </div>
          <div className="flex items-center justify-end gap-1.5 mt-1">
            <span className="inline-block w-3 h-0.5 border-t border-dashed border-slate-400" />
            <span>Chuẩn 90/100</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center my-2">
        <svg
          viewBox="0 0 350 310"
          className="w-full max-w-[360px] select-none"
          role="img"
          aria-label="Biểu đồ radar so sánh 7 chỉ số thói quen với chuẩn khoa học"
        >
          {/* Concentric grid polygons */}
          {[25, 50, 75, 100].map((level) => {
            const pts = dimensions
              .map((_, idx) => {
                const pt = getPoint(idx, level);
                return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
              })
              .join(' ');
            return (
              <polygon
                key={level}
                points={pts}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            );
          })}

          {/* Radial axes */}
          {dimensions.map((d, idx) => {
            const outer = getPoint(idx, 100);
            const labelPt = getLabelPoint(idx);
            const isSelected = idx === selectedIdx;
            return (
              <g key={d.id}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke={isSelected ? '#0F766E' : '#E2E8F0'}
                  strokeWidth={isSelected ? '1.5' : '1'}
                />
                <text
                  x={labelPt.x}
                  y={labelPt.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  onClick={() => setSelectedIdx(idx)}
                  className={`text-[11px] font-medium cursor-pointer transition-colors ${
                    isSelected ? 'fill-teal-700 font-semibold' : 'fill-slate-600 hover:fill-slate-900'
                  }`}
                >
                  {d.shortTitle}
                </text>
              </g>
            );
          })}

          {/* WHO/UNEP Benchmark dashed polygon */}
          <polygon
            points={benchmarkPolygonPoints}
            fill="none"
            stroke="#64748B"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* User current polygon */}
          <polygon
            points={userPolygonPoints}
            fill="rgba(13, 148, 136, 0.16)"
            stroke="#0D9488"
            strokeWidth="2.2"
            strokeLinejoin="round"
            className="transition-all duration-300"
          />

          {/* Interactive vertices */}
          {dimensions.map((d, idx) => {
            const pt = getPoint(idx, d.balanceScore);
            const isSelected = idx === selectedIdx;
            const fillColor =
              d.tier === 'safe'
                ? '#059669'
                : d.tier === 'moderate'
                ? '#D97706'
                : '#DC2626';

            return (
              <circle
                key={d.id}
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 6 : 4.5}
                fill={fillColor}
                stroke="#FFFFFF"
                strokeWidth="2"
                onClick={() => setSelectedIdx(idx)}
                onMouseEnter={() => setSelectedIdx(idx)}
                className="cursor-pointer transition-all duration-150"
              />
            );
          })}
        </svg>
      </div>

      {/* Selected Vertex HUD Readout */}
      {activeDim && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-500 truncate">
              Đang xem: <span className="font-semibold text-slate-800">{activeDim.title}</span>
            </p>
            <p className="text-xs text-slate-600 mt-0.5 font-mono tabular-nums">
              Hiện tại: <strong className="text-slate-900">{activeDim.currentDisplay}</strong> · Chuẩn:{' '}
              {activeDim.optimalDisplay}
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="block text-[11px] font-mono text-slate-500">Cân bằng</span>
            <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
              {activeDim.balanceScore}/100
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
