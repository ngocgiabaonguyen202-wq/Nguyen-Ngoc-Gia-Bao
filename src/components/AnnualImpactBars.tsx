import { AnnualProjection, DimensionRiskResult } from '../utils/riskCalculator';

interface AnnualImpactBarsProps {
  projection: AnnualProjection;
  dimensions: DimensionRiskResult[];
}

export function AnnualImpactBars({ projection, dimensions }: AnnualImpactBarsProps) {
  const sortedByRisk = [...dimensions].sort((a, b) => b.riskScore - a.riskScore);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      {/* 1-Year Cumulative Projection Strip */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <p className="text-xs font-mono text-slate-500 tracking-wide">
              MÔ PHỎNG TÍCH LŨY SAU 1 NĂM (365 NGÀY)
            </p>
            <h3 className="text-lg font-semibold text-slate-900 mt-1">
              Tác động định lượng nếu duy trì thói quen hiện tại
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Tính toán từ hằng số WHO (45 g đường/ly) & UNEP (82.8 g CO2e/chai PET)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <p className="text-xs text-slate-500">Đường nạp từ trà sữa</p>
            <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {projection.extraSugarKgPerYear}{' '}
              <span className="text-xs font-normal text-slate-500">kg/năm</span>
            </p>
            <p className="text-xs text-slate-600 mt-1.5 font-mono tabular-nums">
              ≈ {projection.runningKmToBurn.toLocaleString('vi-VN')} km chạy bộ để tiêu hao
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <p className="text-xs text-slate-500">Rác thải nhựa 1 lần</p>
            <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {projection.plasticItemsPerYear.toLocaleString('vi-VN')}{' '}
              <span className="text-xs font-normal text-slate-500">sản phẩm</span>
            </p>
            <p className="text-xs text-slate-600 mt-1.5 font-mono tabular-nums">
              Phát thải ~{projection.plasticCo2KgPerYear} kg CO2e/năm
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <p className="text-xs text-slate-500">Phơi nhiễm vi nhựa ước tính</p>
            <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {projection.estimatedMicroplasticGramsPerYear}{' '}
              <span className="text-xs font-normal text-slate-500">g/năm</span>
            </p>
            <p className="text-xs text-slate-600 mt-1.5 font-mono tabular-nums">
              ≈ {(projection.estimatedMicroplasticGramsPerYear / 5).toFixed(0)} thẻ nhựa/năm (WWF)
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <p className="text-xs text-slate-500">Nợ giấc ngủ tích lũy</p>
            <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {projection.weeklySleepDebtHours}{' '}
              <span className="text-xs font-normal text-slate-500">giờ/tuần</span>
            </p>
            <p className="text-xs text-slate-600 mt-1.5">
              {projection.weeklySleepDebtHours === 0
                ? 'Không thiếu ngủ so với ngưỡng 7.5h'
                : 'Làm giảm khả năng ghi nhớ & miễn dịch'}
            </p>
          </div>
        </div>
      </div>

      {/* Horizontal Risk Breakdown Bars */}
      <div className="pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-slate-900">
            Xếp hạng điểm rủi ro theo từng thói quen (Cao đến thấp)
          </h4>
          <span className="text-xs font-mono text-slate-500">0 = Tối ưu · 100 = Rủi ro cao</span>
        </div>

        <div className="space-y-3">
          {sortedByRisk.map((dim) => {
            const barBg =
              dim.tier === 'safe'
                ? 'bg-emerald-600'
                : dim.tier === 'moderate'
                ? 'bg-amber-500'
                : 'bg-rose-600';
            const labelText =
              dim.tier === 'safe'
                ? 'text-emerald-700'
                : dim.tier === 'moderate'
                ? 'text-amber-700'
                : 'text-rose-700';

            return (
              <div key={dim.id} className="grid grid-cols-12 items-center gap-3">
                <div className="col-span-5 sm:col-span-4 min-w-0">
                  <p className="text-xs font-medium text-slate-800 truncate">{dim.title}</p>
                  <p className="text-[11px] font-mono text-slate-500 truncate">
                    {dim.currentDisplay}
                  </p>
                </div>

                <div className="col-span-5 sm:col-span-6">
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barBg}`}
                      style={{ width: `${Math.max(4, dim.riskScore)}%` }}
                    />
                  </div>
                </div>

                <div className="col-span-2 text-right font-mono text-xs tabular-nums">
                  <span className={`font-semibold ${labelText}`}>{dim.riskScore}</span>
                  <span className="text-slate-400">/100</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
