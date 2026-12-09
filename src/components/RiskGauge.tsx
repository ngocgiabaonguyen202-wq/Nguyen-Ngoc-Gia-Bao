import { AlertTriangle, CheckCircle2, OctagonAlert } from 'lucide-react';
import { RiskTier } from '../data/scientificData';

interface RiskGaugeProps {
  overallScore: number;
  overallTier: RiskTier;
  overallTierLabel: string;
  healthRiskScore: number;
  ecoRiskScore: number;
  summary: string;
}

export function RiskGauge({
  overallScore,
  overallTier,
  overallTierLabel,
  healthRiskScore,
  ecoRiskScore,
  summary,
}: RiskGaugeProps) {
  // Semi-circle arc math: center (140, 130), radius 96
  const cx = 140;
  const cy = 130;
  const r = 96;
  const circumference = Math.PI * r; // half circle
  const clampedScore = Math.max(0, Math.min(100, overallScore));
  const strokeDashoffset = circumference * (1 - clampedScore / 100);

  // Needle angle: -90deg (left, score 0) to +90deg (right, score 100)
  const angleDeg = -90 + (clampedScore / 100) * 180;
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  const needleLen = 78;
  const nx = cx + needleLen * Math.cos(angleRad);
  const ny = cy + needleLen * Math.sin(angleRad);

  const tierStyles: Record<
    RiskTier,
    { text: string; stroke: string; surface: string; icon: typeof CheckCircle2 }
  > = {
    safe: {
      text: 'text-emerald-700',
      stroke: '#059669',
      surface: 'bg-emerald-50 border-emerald-200',
      icon: CheckCircle2,
    },
    moderate: {
      text: 'text-amber-700',
      stroke: '#D97706',
      surface: 'bg-amber-50 border-amber-200',
      icon: AlertTriangle,
    },
    high: {
      text: 'text-rose-700',
      stroke: '#DC2626',
      surface: 'bg-rose-50 border-rose-200',
      icon: OctagonAlert,
    },
  };

  const currentStyle = tierStyles[overallTier];
  const TierIcon = currentStyle.icon;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-mono text-slate-500 tracking-wide">
            CHỈ SỐ RỦI RO TỔNG HỢP
          </p>
          <h3 className="text-lg font-semibold text-slate-900 mt-1">
            Mức độ Cảnh báo Lối sống
          </h3>
        </div>
        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 ${currentStyle.surface} ${currentStyle.text}`}
        >
          <TierIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{overallTierLabel}</span>
        </div>
      </div>

      {/* Calibrated SVG Gauge */}
      <div className="flex flex-col items-center my-4">
        <svg
          viewBox="0 0 280 156"
          className="w-full max-w-[300px] overflow-visible"
          role="img"
          aria-label={`Đồng hồ đo rủi ro tổng hợp đạt ${clampedScore} trên 100 điểm, mức ${overallTierLabel}`}
        >
          {/* Background segmented reference zones */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Subtle zone tick markers at 30 and 60 */}
          {[0, 30, 60, 100].map((tick) => {
            const tRad = (((-90 + (tick / 100) * 180) - 90) * Math.PI) / 180;
            const x1 = cx + (r - 13) * Math.cos(tRad);
            const y1 = cy + (r - 13) * Math.sin(tRad);
            const x2 = cx + (r + 13) * Math.cos(tRad);
            const y2 = cy + (r + 13) * Math.sin(tRad);
            const lx = cx + (r + 24) * Math.cos(tRad);
            const ly = cy + (r + 24) * Math.sin(tRad);
            return (
              <g key={tick}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />
                <text
                  x={lx}
                  y={ly + 3}
                  textAnchor="middle"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Active progress arc */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke={currentStyle.stroke}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-300 ease-out"
          />

          {/* Precision needle */}
          <line
            x1={cx}
            y1={cy}
            x2={nx}
            y2={ny}
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="transition-all duration-300 ease-out"
          />
          <circle cx={cx} cy={cy} r="6" fill="#0F172A" />
          <circle cx={cx} cy={cy} r="2.5" fill="#FFFFFF" />

          {/* Score Readout */}
          <text
            x={cx}
            y={cy - 22}
            textAnchor="middle"
            className="fill-slate-900 font-mono text-3xl font-bold tabular-nums"
          >
            {clampedScore}
          </text>
          <text
            x={cx}
            y={cy - 4}
            textAnchor="middle"
            className="fill-slate-400 font-mono text-[11px]"
          >
            / 100 ĐIỂM RỦI RO
          </text>
        </svg>

        <p className="text-sm text-slate-600 text-center max-w-md mt-2 leading-relaxed">
          {summary}
        </p>
      </div>

      {/* Sub-indices strip */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>Rủi ro Sức khỏe</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {healthRiskScore}/100
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                healthRiskScore <= 30
                  ? 'bg-emerald-600'
                  : healthRiskScore <= 60
                  ? 'bg-amber-500'
                  : 'bg-rose-600'
              }`}
              style={{ width: `${healthRiskScore}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>Áp lực Môi trường</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {ecoRiskScore}/100
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                ecoRiskScore <= 30
                  ? 'bg-emerald-600'
                  : ecoRiskScore <= 60
                  ? 'bg-amber-500'
                  : 'bg-rose-600'
              }`}
              style={{ width: `${ecoRiskScore}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
