import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_HABITS,
  HabitId,
  HabitInputState,
  PRESET_SCENARIOS,
  formatBedtimeHour,
} from './data/scientificData';
import { calculateAssessment } from './utils/riskCalculator';
import { HabitControlDeck } from './components/HabitControlDeck';
import { RiskGauge } from './components/RiskGauge';
import { HabitRadarChart } from './components/HabitRadarChart';
import { AnnualImpactBars } from './components/AnnualImpactBars';
import { RecommendationsSection } from './components/RecommendationsSection';
import { ScientificReferenceTable } from './components/ScientificReferenceTable';
import {
  FeedbackEntry,
  HistoryAndFeedback,
  SavedAssessmentRecord,
} from './components/HistoryAndFeedback';

const HISTORY_STORAGE_KEY = 'nhip_song_xanh_history_v1';
const FEEDBACK_STORAGE_KEY = 'nhip_song_xanh_feedback_v1';

export default function App() {
  const [habits, setHabits] = useState<HabitInputState>(DEFAULT_HABITS);
  const [activePresetId, setActivePresetId] = useState<string | null>('default');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [history, setHistory] = useState<SavedAssessmentRecord[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedAssessmentRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [feedbackList, setFeedbackList] = useState<FeedbackEntry[]>(() => {
    try {
      const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as FeedbackEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedbackList));
    } catch {
      // Ignore storage quota errors
    }
  }, [feedbackList]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const assessment = useMemo(() => calculateAssessment(habits), [habits]);

  const handleChangeHabit = (id: HabitId, value: number) => {
    setActivePresetId(null);
    setHabits((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleApplyPreset = (presetId: string) => {
    const found = PRESET_SCENARIOS.find((p) => p.id === presetId);
    if (!found) return;
    setHabits(found.values);
    setActivePresetId(presetId);
    showToast(`Đã áp dụng hồ sơ mẫu: ${found.name}`);
  };

  const handleReset = () => {
    setHabits(DEFAULT_HABITS);
    setActivePresetId('default');
    showToast('Đã đặt lại toàn bộ chỉ số về mức mặc định.');
    const el = document.getElementById('assessment');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleApplyOptimalForHabit = (id: HabitId, optimalValue: number) => {
    setActivePresetId(null);
    setHabits((prev) => ({
      ...prev,
      [id]: optimalValue,
    }));
    showToast('Đã mô phỏng điều chỉnh chỉ số về ngưỡng chuẩn.');
  };

  const handleSaveSnapshot = () => {
    const now = new Date();
    const timeLabel = now.toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    });

    const summaryNote = `${habits.bubbleTeaPerWeek} ly trà sữa/tuần · Ngủ ${formatBedtimeHour(
      habits.bedtimeHour
    )} (${habits.sleepHours.toFixed(1)}h) · ${habits.plasticPerDay} nhựa/ngày`;

    const newRecord: SavedAssessmentRecord = {
      id: `${Date.now()}`,
      timestamp: timeLabel,
      overallRiskScore: assessment.overallRiskScore,
      healthRiskScore: assessment.healthRiskScore,
      ecoRiskScore: assessment.ecoRiskScore,
      overallTier: assessment.overallTier,
      overallTierLabel: assessment.overallTierLabel,
      note: summaryNote,
    };

    setHistory((prev) => [newRecord, ...prev].slice(0, 15));
    showToast('Đã lưu kết quả đánh giá vào nhật ký cá nhân.');
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
    showToast('Đã xóa toàn bộ lịch sử đánh giá.');
  };

  const handleSubmitFeedback = (rating: number, comment: string) => {
    const timeLabel = new Date().toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    });
    const entry: FeedbackEntry = {
      id: `${Date.now()}`,
      timestamp: timeLabel,
      rating,
      comment,
    };
    setFeedbackList((prev) => [entry, ...prev].slice(0, 20));
    showToast('Cảm ơn bạn đã gửi góp ý tinh chỉnh.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Bar Contract: Exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Nhịp Sống Xanh
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#assessment"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Đánh giá
            </a>
            <a
              href="#charts"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Biểu đồ
            </a>
            <a
              href="#recommendations"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Khuyến nghị
            </a>
            <a
              href="#science-data"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Dữ liệu khoa học
            </a>
            <a
              href="#history-feedback"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Lịch sử
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              Đánh giá lại
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Hero Intro */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-teal-700 font-medium tracking-wide">
              CÔNG CỤ TỰ ĐÁNH GIÁ & CẢNH BÁO THÓI QUEN HÀNG NGÀY
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2 text-balance">
              Đo lường rủi ro sức khỏe và dấu chân sinh thái từ nhịp sống mỗi ngày
            </h1>
            <p className="text-base text-slate-600 mt-3 leading-relaxed max-w-2xl">
              Điều chỉnh 7 chỉ số thói quen thực tế để hệ thống tính toán điểm rủi ro, trực quan hóa qua đồng hồ cảnh báo và đối chiếu trực tiếp với dữ liệu khoa học của WHO, UNEP, CDC và Viện Dinh dưỡng Quốc gia.
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-500 shrink-0">
            <div>
              <span className="block font-mono text-slate-900 font-semibold text-sm">7 chỉ số</span>
              <span>Đa chiều sức khỏe & nhựa</span>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <span className="block font-mono text-slate-900 font-semibold text-sm">3 ngưỡng</span>
              <span>An toàn · Lưu ý · Cảnh báo</span>
            </div>
          </div>
        </section>

        {/* Two-Zone Interactive Assessment Stage */}
        <section
          id="assessment"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-5">
            <HabitControlDeck
              habits={habits}
              dimensions={assessment.dimensions}
              activePresetId={activePresetId}
              onChangeHabit={handleChangeHabit}
              onApplyPreset={handleApplyPreset}
              onReset={handleReset}
              onSaveSnapshot={handleSaveSnapshot}
            />
          </div>

          <div id="charts" className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              <RiskGauge
                overallScore={assessment.overallRiskScore}
                overallTier={assessment.overallTier}
                overallTierLabel={assessment.overallTierLabel}
                healthRiskScore={assessment.healthRiskScore}
                ecoRiskScore={assessment.ecoRiskScore}
                summary={assessment.overallSummary}
              />
              <HabitRadarChart dimensions={assessment.dimensions} />
            </div>

            <AnnualImpactBars
              projection={assessment.annualProjection}
              dimensions={assessment.dimensions}
            />
          </div>
        </section>

        {/* Scientific Recommendations */}
        <RecommendationsSection
          recommendations={assessment.prioritizedRecommendations}
          onApplyOptimalForHabit={handleApplyOptimalForHabit}
        />

        {/* Phase 2 Reference Table */}
        <ScientificReferenceTable />

        {/* Assessment History & Interactive Feedback */}
        <HistoryAndFeedback
          history={history}
          feedbackList={feedbackList}
          currentAssessment={assessment}
          onDeleteHistoryItem={handleDeleteHistoryItem}
          onClearHistory={handleClearHistory}
          onSubmitFeedback={handleSubmitFeedback}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            Nhịp Sống Xanh · Công cụ giáo dục & tự đánh giá dựa trên dữ liệu khoa học (WHO, UNEP, CDC, Bộ Y tế VN).
          </p>
          <p>
            Lưu ý: Chỉ số mang tính tham khảo giáo dục, không thay thế tư vấn y khoa chuyên sâu.
          </p>
        </div>
      </footer>

      {/* Non-intrusive Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg border border-slate-700"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
