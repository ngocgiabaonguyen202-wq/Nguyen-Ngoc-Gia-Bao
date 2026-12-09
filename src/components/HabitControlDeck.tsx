import {
  AlertTriangle,
  CheckCircle2,
  Minus,
  OctagonAlert,
  Plus,
  RotateCcw,
  BookmarkPlus,
} from 'lucide-react';
import {
  HabitId,
  HabitInputState,
  PRESET_SCENARIOS,
  SCIENTIFIC_REFERENCES,
  formatBedtimeHour,
} from '../data/scientificData';
import { DimensionRiskResult } from '../utils/riskCalculator';

interface HabitControlDeckProps {
  habits: HabitInputState;
  dimensions: DimensionRiskResult[];
  activePresetId: string | null;
  onChangeHabit: (id: HabitId, value: number) => void;
  onApplyPreset: (presetId: string) => void;
  onReset: () => void;
  onSaveSnapshot: () => void;
}

export function HabitControlDeck({
  habits,
  dimensions,
  activePresetId,
  onChangeHabit,
  onApplyPreset,
  onReset,
  onSaveSnapshot,
}: HabitControlDeckProps) {
  const dimMap = Object.fromEntries(dimensions.map((d) => [d.id, d]));

  const formatDisplayValue = (id: HabitId, val: number) => {
    if (id === 'bedtimeHour') return formatBedtimeHour(val);
    if (id === 'sleepHours' || id === 'screenHoursPerDay' || id === 'waterLitersPerDay') {
      return val.toFixed(1);
    }
    return String(val);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <p className="text-xs font-mono text-slate-500 tracking-wide">
            BẢNG NHẬP THÓI QUEN HÀNG NGÀY
          </p>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            Điều chỉnh chỉ số sinh hoạt của bạn
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Đặt lại mặc định</span>
          </button>
          <button
            type="button"
            onClick={onSaveSnapshot}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lưu kết quả</span>
          </button>
        </div>
      </div>

      {/* Preset scenario selector */}
      <div className="py-4 border-b border-slate-100">
        <p className="text-xs font-medium text-slate-500 mb-2.5">
          Thử nhanh theo hồ sơ mẫu thực tế:
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESET_SCENARIOS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset.id)}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors text-left whitespace-nowrap shrink-0 min-h-[40px] ${
                  isActive
                    ? 'bg-teal-50 border-teal-600 text-teal-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {preset.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 7 Habit Controls */}
      <div className="divide-y divide-slate-100">
        {SCIENTIFIC_REFERENCES.map((ref) => {
          const val = habits[ref.id];
          const dim = dimMap[ref.id];
          const percent = ((val - ref.min) / (ref.max - ref.min)) * 100;

          const tierBadge =
            dim.tier === 'safe'
              ? {
                  color: 'text-emerald-700',
                  Icon: CheckCircle2,
                  barColor: '#059669',
                }
              : dim.tier === 'moderate'
              ? {
                  color: 'text-amber-700',
                  Icon: AlertTriangle,
                  barColor: '#D97706',
                }
              : {
                  color: 'text-rose-700',
                  Icon: OctagonAlert,
                  barColor: '#DC2626',
                };

          const StatusIcon = tierBadge.Icon;

          return (
            <div key={ref.id} className="py-4 first:pt-5 last:pb-1">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="min-w-0">
                  <label
                    htmlFor={`slider-${ref.id}`}
                    className="block text-sm font-semibold text-slate-900"
                  >
                    {ref.title}
                  </label>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span>{ref.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span>Chuẩn: {ref.safeRangeText}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="flex items-baseline justify-end gap-1">
                    <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {formatDisplayValue(ref.id, val)}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      {ref.unit}
                    </span>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 text-xs font-medium mt-0.5 ${tierBadge.color}`}
                  >
                    <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{dim.tierLabel}</span>
                  </div>
                </div>
              </div>

              {/* Slider + Stepper buttons */}
              <div className="flex items-center gap-3 mt-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onChangeHabit(
                      ref.id,
                      Math.max(ref.min, Number((val - ref.step).toFixed(2)))
                    )
                  }
                  disabled={val <= ref.min}
                  aria-label={`Giảm ${ref.title}`}
                  className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <div className="flex-1">
                  <input
                    id={`slider-${ref.id}`}
                    type="range"
                    min={ref.min}
                    max={ref.max}
                    step={ref.step}
                    value={val}
                    onChange={(e) => onChangeHabit(ref.id, parseFloat(e.target.value))}
                    className="sci-slider"
                    style={{
                      background: `linear-gradient(to right, ${tierBadge.barColor} 0%, ${tierBadge.barColor} ${percent}%, #E2E8F0 ${percent}%, #E2E8F0 100%)`,
                    }}
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
                    <span>{formatDisplayValue(ref.id, ref.min)}</span>
                    <span>{formatDisplayValue(ref.id, ref.max)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onChangeHabit(
                      ref.id,
                      Math.min(ref.max, Number((val + ref.step).toFixed(2)))
                    )
                  }
                  disabled={val >= ref.max}
                  aria-label={`Tăng ${ref.title}`}
                  className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
