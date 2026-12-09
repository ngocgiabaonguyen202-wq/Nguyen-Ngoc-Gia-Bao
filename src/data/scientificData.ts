export type HabitId =
  | 'bubbleTeaPerWeek'
  | 'bedtimeHour'
  | 'sleepHours'
  | 'plasticPerDay'
  | 'exerciseMinsPerDay'
  | 'screenHoursPerDay'
  | 'waterLitersPerDay';

export interface HabitInputState {
  bubbleTeaPerWeek: number;
  bedtimeHour: number; // 21.0 to 26.5 (24 = 00:00, 25 = 01:00, 26 = 02:00)
  sleepHours: number;
  plasticPerDay: number;
  exerciseMinsPerDay: number;
  screenHoursPerDay: number;
  waterLitersPerDay: number;
}

export type RiskTier = 'safe' | 'moderate' | 'high';

export interface ScientificReferenceItem {
  id: HabitId;
  title: string;
  shortTitle: string;
  domain: 'Sức khỏe chuyển hóa' | 'Nhịp sinh học' | 'Môi trường & Vi nhựa' | 'Thể chất & Thị lực';
  unit: string;
  min: number;
  max: number;
  step: number;
  safeRangeText: string;
  moderateRangeText: string;
  highRangeText: string;
  scientificSummary: string;
  citation: string;
  keyMetricLabel: string;
}

export interface PresetScenario {
  id: string;
  name: string;
  summary: string;
  values: HabitInputState;
}

export const DEFAULT_HABITS: HabitInputState = {
  bubbleTeaPerWeek: 3,
  bedtimeHour: 23.5,
  sleepHours: 6.5,
  plasticPerDay: 2,
  exerciseMinsPerDay: 25,
  screenHoursPerDay: 5.5,
  waterLitersPerDay: 1.4,
};

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'default',
    name: 'Mức trung bình hiện nay',
    summary: '3 ly trà sữa/tuần · Ngủ 23:30 (6.5h) · 2 chai nhựa/ngày',
    values: DEFAULT_HABITS,
  },
  {
    id: 'exam_cram',
    name: 'Học sinh ôn thi thức khuya',
    summary: '4 ly trà sữa/tuần · Ngủ 01:30 (5.0h) · Ít vận động',
    values: {
      bubbleTeaPerWeek: 4,
      bedtimeHour: 25.5,
      sleepHours: 5.0,
      plasticPerDay: 2,
      exerciseMinsPerDay: 10,
      screenHoursPerDay: 8.5,
      waterLitersPerDay: 1.0,
    },
  },
  {
    id: 'convenience_heavy',
    name: 'Lạm dụng đồ ngọt & nhựa 1 lần',
    summary: '7 ly trà sữa/tuần · 5 đồ nhựa/ngày · Ít uống nước lọc',
    values: {
      bubbleTeaPerWeek: 7,
      bedtimeHour: 24.5,
      sleepHours: 6.0,
      plasticPerDay: 5,
      exerciseMinsPerDay: 15,
      screenHoursPerDay: 7.0,
      waterLitersPerDay: 0.8,
    },
  },
  {
    id: 'who_green',
    name: 'Chuẩn khuyến nghị WHO & Xanh',
    summary: '0-1 ly trà sữa/tuần · Ngủ 22:30 (8.0h) · 0 đồ nhựa 1 lần',
    values: {
      bubbleTeaPerWeek: 0,
      bedtimeHour: 22.5,
      sleepHours: 8.0,
      plasticPerDay: 0,
      exerciseMinsPerDay: 45,
      screenHoursPerDay: 2.5,
      waterLitersPerDay: 2.2,
    },
  },
];

export const SCIENTIFIC_REFERENCES: ScientificReferenceItem[] = [
  {
    id: 'bubbleTeaPerWeek',
    title: 'Trà sữa & Đồ uống nhiều đường',
    shortTitle: 'Đồ uống đường',
    domain: 'Sức khỏe chuyển hóa',
    unit: 'ly/tuần',
    min: 0,
    max: 14,
    step: 1,
    safeRangeText: '0 – 1 ly/tuần',
    moderateRangeText: '2 – 3 ly/tuần',
    highRangeText: '≥ 4 ly/tuần',
    scientificSummary:
      'Một ly trà sữa 500 ml chứa trung bình 40–55 g đường tự do và 350–450 kcal. WHO khuyến cáo lượng đường tự do tối đa < 25 g/ngày để ngăn ngừa đề kháng insulin, gan nhiễm mỡ và béo phì.',
    citation: 'WHO Guideline: Sugars intake for adults and children (2015); Viện Dinh dưỡng Quốc gia VN',
    keyMetricLabel: '~45 g đường & 380 kcal / ly 500 ml',
  },
  {
    id: 'bedtimeHour',
    title: 'Giờ đi ngủ trung bình',
    shortTitle: 'Giờ đi ngủ',
    domain: 'Nhịp sinh học',
    unit: 'giờ',
    min: 21,
    max: 26.5,
    step: 0.5,
    safeRangeText: '21:30 – 23:00',
    moderateRangeText: '23:30 – 00:00',
    highRangeText: 'Sau 00:00',
    scientificSummary:
      'Hormone Melatonin và hormone tăng trưởng tiết mạnh nhất trong khung 22:00–02:00 khi cơ thể ngủ sâu. Ngủ sau 00:00 làm lệch pha nhịp sinh học, tăng cortisol sáng hôm sau và tăng 25% nguy cơ rối loạn tim mạch.',
    citation: 'National Sleep Foundation Consensus; European Heart Journal Digital Health (2021)',
    keyMetricLabel: 'Đỉnh phục hồi sinh học: 22:00 – 02:00',
  },
  {
    id: 'sleepHours',
    title: 'Thời lượng ngủ mỗi đêm',
    shortTitle: 'Thời lượng ngủ',
    domain: 'Nhịp sinh học',
    unit: 'giờ/đêm',
    min: 4,
    max: 10,
    step: 0.5,
    safeRangeText: '7.5 – 9.0 giờ',
    moderateRangeText: '6.5 – 7.0 giờ',
    highRangeText: '< 6.0 giờ hoặc > 9.5 giờ',
    scientificSummary:
      'Thanh thiếu niên và người trẻ cần 7–9 giờ ngủ mỗi đêm để củng cố trí nhớ ở hồi hải mã. Thiếu ngủ (< 6 giờ) làm suy giảm khả năng tập trung tương đương nồng độ cồn 0.05% trong máu.',
    citation: 'CDC Sleep & Sleep Disorders; American Academy of Sleep Medicine (AASM)',
    keyMetricLabel: 'Khuyến nghị chuẩn: 7.5 – 8.5 giờ/đêm',
  },
  {
    id: 'plasticPerDay',
    title: 'Chai nhựa & Ly nhựa dùng 1 lần',
    shortTitle: 'Nhựa 1 lần',
    domain: 'Môi trường & Vi nhựa',
    unit: 'sản phẩm/ngày',
    min: 0,
    max: 10,
    step: 1,
    safeRangeText: '0 sản phẩm/ngày',
    moderateRangeText: '1 – 2 sản phẩm/ngày',
    highRangeText: '≥ 3 sản phẩm/ngày',
    scientificSummary:
      'Mỗi chai nhựa PET 500 ml mất ~450 năm phân hủy và tạo ~82.8 g CO2e. Nghiên cứu WWF chỉ ra con người có thể hấp thụ tới ~5 g vi nhựa/tuần (tương đương 1 thẻ tín dụng), phần lớn từ nước đóng chai và đồ hộp nhựa nóng.',
    citation: 'UNEP Single-Use Plastics Report; WWF & University of Newcastle Microplastics Study',
    keyMetricLabel: '~82.8 g CO2e & 450 năm phân hủy / chai',
  },
  {
    id: 'exerciseMinsPerDay',
    title: 'Vận động thể lực trung bình',
    shortTitle: 'Vận động',
    domain: 'Thể chất & Thị lực',
    unit: 'phút/ngày',
    min: 0,
    max: 120,
    step: 5,
    safeRangeText: '≥ 45 phút/ngày',
    moderateRangeText: '20 – 40 phút/ngày',
    highRangeText: '< 20 phút/ngày',
    scientificSummary:
      'WHO khuyến nghị người trưởng thành vận động vừa ít nhất 150–300 phút/tuần (~30–45 phút/ngày) và thanh thiếu niên 60 phút/ngày. Vận động đều giúp cải thiện độ nhạy insulin và giảm 30% stress.',
    citation: 'WHO Guidelines on Physical Activity and Sedentary Behaviour (2020)',
    keyMetricLabel: 'Mục tiêu WHO: ≥ 30–60 phút/ngày',
  },
  {
    id: 'screenHoursPerDay',
    title: 'Màn hình giải trí ngoài học/làm',
    shortTitle: 'Màn hình',
    domain: 'Thể chất & Thị lực',
    unit: 'giờ/ngày',
    min: 0,
    max: 14,
    step: 0.5,
    safeRangeText: '≤ 2.5 giờ/ngày',
    moderateRangeText: '3.0 – 5.0 giờ/ngày',
    highRangeText: '> 5.0 giờ/ngày',
    scientificSummary:
      'Tiếp xúc màn hình giải trí > 4 giờ/ngày làm tăng hội chứng thị giác màn hình (khô mắt, giảm tần suất chớp mắt 50%). Ánh sáng xanh 460 nm buổi tối ức chế melatonin tới 50% và gây trễ giấc ngủ.',
    citation: 'American Academy of Ophthalmology; Harvard Health Publishing (Blue Light Study)',
    keyMetricLabel: 'Quy tắc 20-20-20 bảo vệ võng mạc',
  },
  {
    id: 'waterLitersPerDay',
    title: 'Lượng nước lọc uống mỗi ngày',
    shortTitle: 'Nước lọc',
    domain: 'Sức khỏe chuyển hóa',
    unit: 'lít/ngày',
    min: 0.2,
    max: 3.5,
    step: 0.2,
    safeRangeText: '1.8 – 2.6 lít/ngày',
    moderateRangeText: '1.2 – 1.6 lít/ngày',
    highRangeText: '< 1.2 lít/ngày',
    scientificSummary:
      'Mất nước nhẹ (1–2% trọng lượng cơ thể) đã làm giảm trí nhớ ngắn hạn, tăng mệt mỏi và tăng gánh nặng lọc cho thận. Uống đủ 2 lít nước lọc giúp giảm cảm giác thèm đồ uống có đường.',
    citation: 'National Academies of Sciences (NAM); Bộ Y tế Việt Nam (Viện Dinh dưỡng)',
    keyMetricLabel: 'Khuyến nghị chuẩn: ~2.0 – 2.5 lít/ngày',
  },
];

export function formatBedtimeHour(hourVal: number): string {
  const normalized = hourVal >= 24 ? hourVal - 24 : hourVal;
  const h = Math.floor(normalized);
  const m = Math.round((normalized - h) * 60);
  const hh = h.toString().padStart(2, '0');
  const mm = m.toString().padStart(2, '0');
  return `${hh}:${mm}`;
}
