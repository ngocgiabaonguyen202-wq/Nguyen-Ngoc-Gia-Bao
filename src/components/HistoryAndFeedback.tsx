import { useState } from 'react';
import {
  Check,
  Copy,
  MessageSquarePlus,
  Trash2,
} from 'lucide-react';
import { RiskTier } from '../data/scientificData';
import { FullAssessmentResult } from '../utils/riskCalculator';

export interface SavedAssessmentRecord {
  id: string;
  timestamp: string;
  overallRiskScore: number;
  healthRiskScore: number;
  ecoRiskScore: number;
  overallTier: RiskTier;
  overallTierLabel: string;
  note: string;
}

export interface FeedbackEntry {
  id: string;
  timestamp: string;
  rating: number;
  comment: string;
}

interface HistoryAndFeedbackProps {
  history: SavedAssessmentRecord[];
  feedbackList: FeedbackEntry[];
  currentAssessment: FullAssessmentResult;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
  onSubmitFeedback: (rating: number, comment: string) => void;
}

export function HistoryAndFeedback({
  history,
  feedbackList,
  currentAssessment,
  onDeleteHistoryItem,
  onClearHistory,
  onSubmitFeedback,
}: HistoryAndFeedbackProps) {
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState<boolean>(false);

  const handleCopyReport = async () => {
    const topRisks = currentAssessment.prioritizedRecommendations
      .slice(0, 3)
      .map((r) => `- ${r.title}: ${r.currentDisplay} (Rủi ro ${r.riskScore}/100 - ${r.tierLabel})`)
      .join('\n');

    const text = `BÁO CÁO TỰ ĐÁNH GIÁ NHỊP SỐNG XANH
• Điểm rủi ro tổng hợp: ${currentAssessment.overallRiskScore}/100 (${currentAssessment.overallTierLabel})
• Rủi ro sức khỏe: ${currentAssessment.healthRiskScore}/100 | Áp lực môi trường: ${currentAssessment.ecoRiskScore}/100
• Dự báo 1 năm: ${currentAssessment.annualProjection.extraSugarKgPerYear} kg đường/năm | ${currentAssessment.annualProjection.plasticItemsPerYear} đồ nhựa/năm (${currentAssessment.annualProjection.plasticCo2KgPerYear} kg CO2e)
• Top 3 yếu tố cần chú ý:
${topRisks}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (!trimmed) return;
    onSubmitFeedback(rating, trimmed);
    setComment('');
    setFeedbackSuccess(true);
    setTimeout(() => setFeedbackSuccess(false), 3000);
  };

  return (
    <section id="history-feedback" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: Saved Assessment History */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <p className="text-xs font-mono text-slate-500 tracking-wide">
                NHẬT KÝ THEO DÕI CÁ NHÂN
              </p>
              <h3 className="text-lg font-semibold text-slate-900 mt-1">
                Lịch sử các lần tự đánh giá
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyReport}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sao chép báo cáo</span>
                  </>
                )}
              </button>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Xóa hết
                </button>
              )}
            </div>
          </div>

          {history.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-700">
                Chưa có bản ghi lịch sử nào được lưu.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Nhấn nút &ldquo;Lưu kết quả&rdquo; ở bảng điều khiển để theo dõi tiến bộ giữa các lần đánh giá.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 mt-2 max-h-[300px] overflow-y-auto">
              {history.map((item, index) => {
                const prevItem = history[index + 1];
                const delta = prevItem ? item.overallRiskScore - prevItem.overallRiskScore : null;
                const tierColor =
                  item.overallTier === 'safe'
                    ? 'text-emerald-700'
                    : item.overallTier === 'moderate'
                    ? 'text-amber-700'
                    : 'text-rose-700';

                return (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono">{item.timestamp}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold ${tierColor}`}>
                          {item.overallTierLabel}
                        </span>
                        {delta !== null && delta !== 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`font-mono ${
                                delta < 0 ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {delta < 0 ? `${delta} điểm rủi ro` : `+${delta} điểm rủi ro`}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-slate-700 mt-1 truncate">{item.note}</p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                        {item.overallRiskScore}/100
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteHistoryItem(item.id)}
                        aria-label="Xóa bản ghi này"
                        className="p-2 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Interactive User Feedback & Refinement Notes */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4">
        <div>
          <div className="pb-4 border-b border-slate-100">
            <p className="text-xs font-mono text-slate-500 tracking-wide">
              PHẢN HỒI TRẢI NGHIỆM & TINH CHỈNH
            </p>
            <h3 className="text-lg font-semibold text-slate-900 mt-1">
              Đánh giá công cụ & Góp ý cải thiện
            </h3>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="space-y-4 mt-4">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2">
                Mức độ hữu ích của cảnh báo và biểu đồ:
              </span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(num)}
                    className={`w-10 h-10 rounded-lg border font-mono text-sm font-semibold transition-colors ${
                      rating === num
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {num}
                  </button>
                ))}
                <span className="text-xs text-slate-500 ml-2">
                  {rating >= 4 ? 'Rất trực quan' : rating === 3 ? 'Khá ổn' : 'Cần cải thiện'}
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="feedback-comment"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Góp ý sửa lỗi hiển thị, màu sắc hoặc tính năng cần bổ sung:
              </label>
              <textarea
                id="feedback-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ví dụ: Cảnh báo đường trà sữa rất rõ ràng, nên bổ sung thêm mục theo dõi..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="submit"
                disabled={!comment.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Gửi phản hồi</span>
              </button>

              {feedbackSuccess && (
                <span className="text-xs font-medium text-emerald-700">
                  Đã ghi nhận góp ý của bạn.
                </span>
              )}
            </div>
          </form>
        </div>

        {feedbackList.length > 0 && (
          <div className="pt-3 border-t border-slate-100 space-y-2 max-h-[140px] overflow-y-auto">
            <p className="text-xs font-medium text-slate-500">
              Phản hồi gần đây ({feedbackList.length}):
            </p>
            {feedbackList.map((fb) => (
              <div
                key={fb.id}
                className="bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between text-slate-500 font-mono">
                  <span>Điểm: {fb.rating}/5</span>
                  <span>{fb.timestamp}</span>
                </div>
                <p className="text-slate-700 mt-1">{fb.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
