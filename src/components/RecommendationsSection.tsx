import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  OctagonAlert,
} from 'lucide-react';
import { HabitId, HabitInputState } from '../data/scientificData';
import { DimensionRiskResult } from '../utils/riskCalculator';

interface RecommendationsSectionProps {
  recommendations: DimensionRiskResult[];
  onApplyOptimalForHabit: (id: HabitId, optimalValue: number) => void;
}

const OPTIMAL_TARGETS: Record<HabitId, number> = {
  bubbleTeaPerWeek: 1,
  bedtimeHour: 22.5,
  sleepHours: 8.0,
  plasticPerDay: 0,
  exerciseMinsPerDay: 45,
  screenHoursPerDay: 2.5,
  waterLitersPerDay: 2.0,
};

export function RecommendationsSection({
  recommendations,
  onApplyOptimalForHabit,
}: RecommendationsSectionProps) {
  const [filter, setFilter] = useState<'all' | 'priority' | 'safe'>('all');

  const filtered = recommendations.filter((r) => {
    if (filter === 'priority') return r.tier !== 'safe';
    if (filter === 'safe') return r.tier === 'safe';
    return true;
  });

  const priorityCount = recommendations.filter((r) => r.tier !== 'safe').length;
  const safeCount = recommendations.filter((r) => r.tier === 'safe').length;

  return (
    <section id="recommendations" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-slate-500 tracking-wide">
            KHUYẾN NGHỊ TỪ DỮ LIỆU KHOA HỌC
          </p>
          <h2 className="text-2xl font-bold text-slate-900 mt-1 text-balance">
            Kế hoạch điều chỉnh ưu tiên dựa trên kết quả của bạn
          </h2>
        </div>

        {/* Interactive segmented filter tabs */}
        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg"
          role="tablist"
          aria-label="Lọc khuyến nghị theo mức độ"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              filter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tất cả ({recommendations.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'priority'}
            onClick={() => setFilter('priority')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              filter === 'priority'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cần cải thiện ({priorityCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'safe'}
            onClick={() => setFilter('safe')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              filter === 'safe'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Đang đạt chuẩn ({safeCount})
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            Không có chỉ số nào nằm trong nhóm lọc này.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((rec) => {
            const tierMeta =
              rec.tier === 'safe'
                ? {
                    text: 'text-emerald-700',
                    Icon: CheckCircle2,
                    border: 'border-slate-200',
                  }
                : rec.tier === 'moderate'
                ? {
                    text: 'text-amber-700',
                    Icon: AlertTriangle,
                    border: 'border-amber-200',
                  }
                : {
                    text: 'text-rose-700',
                    Icon: OctagonAlert,
                    border: 'border-rose-200',
                  };
            const TierIcon = tierMeta.Icon;

            return (
              <article
                key={rec.id}
                className={`bg-white border ${tierMeta.border} rounded-xl p-5 flex flex-col justify-between gap-4`}
              >
                <div className="space-y-3">
                  {/* Top metadata row: unboxed text with middot separator */}
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${tierMeta.text}`}
                    >
                      <TierIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{rec.tierLabel}</span>
                    </div>

                    <div className="text-xs font-mono text-slate-500 tabular-nums">
                      <span>{rec.currentDisplay}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        /
                      </span>
                      <span>Chuẩn {rec.optimalDisplay}</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {rec.recommendationTitle}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {rec.recommendationBody}
                    </p>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded-lg px-3.5 py-2.5 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Hiệu quả dự kiến: </span>
                    {rec.projectedGain}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 min-w-0">
                    <BookOpen className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate" title={rec.citation}>
                      Nguồn: {rec.citation}
                    </span>
                  </div>

                  {rec.tier !== 'safe' && (
                    <button
                      type="button"
                      onClick={() =>
                        onApplyOptimalForHabit(rec.id, OPTIMAL_TARGETS[rec.id])
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Thử điều chỉnh về chuẩn</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
