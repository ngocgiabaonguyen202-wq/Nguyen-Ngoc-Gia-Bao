import { SCIENTIFIC_REFERENCES } from '../data/scientificData';

export function ScientificReferenceTable() {
  return (
    <section id="science-data" className="space-y-4">
      <div>
        <p className="text-xs font-mono text-slate-500 tracking-wide">
          CƠ SỞ DỮ LIỆU KHOA HỌC GIAI ĐOẠN 2
        </p>
        <h2 className="text-2xl font-bold text-slate-900 mt-1 text-balance">
          Bảng ngưỡng tham chiếu & Bằng chứng khoa học
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Hệ thống chấm điểm rủi ro sử dụng các ngưỡng định lượng tổng hợp từ Tổ chức Y tế Thế giới (WHO), Chương trình Môi trường Liên Hợp Quốc (UNEP), CDC và Viện Dinh dưỡng Quốc gia.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-mono text-slate-600">
                <th className="py-3.5 px-4 font-semibold">Chỉ số thói quen</th>
                <th className="py-3.5 px-4 font-semibold">Ngưỡng An toàn</th>
                <th className="py-3.5 px-4 font-semibold">Cần lưu ý</th>
                <th className="py-3.5 px-4 font-semibold">Cảnh báo cao</th>
                <th className="py-3.5 px-4 font-semibold min-w-[260px]">
                  Dữ liệu & Nguồn trích dẫn
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {SCIENTIFIC_REFERENCES.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-4 px-4 align-top">
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.domain}</p>
                    <p className="text-[11px] font-mono text-teal-700 mt-1">
                      {item.keyMetricLabel}
                    </p>
                  </td>
                  <td className="py-4 px-4 align-top font-mono text-xs text-emerald-700 whitespace-nowrap">
                    {item.safeRangeText}
                  </td>
                  <td className="py-4 px-4 align-top font-mono text-xs text-amber-700 whitespace-nowrap">
                    {item.moderateRangeText}
                  </td>
                  <td className="py-4 px-4 align-top font-mono text-xs text-rose-700 whitespace-nowrap">
                    {item.highRangeText}
                  </td>
                  <td className="py-4 px-4 align-top text-xs text-slate-600 leading-relaxed">
                    <p>{item.scientificSummary}</p>
                    <p className="text-[11px] text-slate-400 mt-1.5 font-medium">
                      Trích dẫn: {item.citation}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
