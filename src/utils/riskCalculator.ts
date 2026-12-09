import {
  HabitId,
  HabitInputState,
  RiskTier,
  SCIENTIFIC_REFERENCES,
  formatBedtimeHour,
} from '../data/scientificData';

export interface DimensionRiskResult {
  id: HabitId;
  title: string;
  shortTitle: string;
  riskScore: number; // 0 (optimal) to 100 (critical risk)
  balanceScore: number; // 100 (optimal) to 0 (critical) for Radar Chart
  tier: RiskTier;
  tierLabel: string;
  currentDisplay: string;
  optimalDisplay: string;
  recommendationTitle: string;
  recommendationBody: string;
  projectedGain: string;
  citation: string;
}

export interface AnnualProjection {
  extraSugarKgPerYear: number;
  extraCaloriesPerYear: number;
  runningKmToBurn: number;
  plasticItemsPerYear: number;
  plasticCo2KgPerYear: number;
  estimatedMicroplasticGramsPerYear: number;
  weeklySleepDebtHours: number;
}

export interface FullAssessmentResult {
  overallRiskScore: number; // 0 - 100
  overallTier: RiskTier;
  overallTierLabel: string;
  overallSummary: string;
  healthRiskScore: number; // 0 - 100
  ecoRiskScore: number; // 0 - 100
  dimensions: DimensionRiskResult[];
  prioritizedRecommendations: DimensionRiskResult[];
  annualProjection: AnnualProjection;
}

function clamp(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, val));
}

export function getTierFromRisk(score: number): { tier: RiskTier; label: string } {
  if (score <= 30) {
    return { tier: 'safe', label: 'An toàn' };
  }
  if (score <= 60) {
    return { tier: 'moderate', label: 'Cần lưu ý' };
  }
  return { tier: 'high', label: 'Cảnh báo cao' };
}

export function calculateAssessment(habits: HabitInputState): FullAssessmentResult {
  const refMap = Object.fromEntries(SCIENTIFIC_REFERENCES.map((r) => [r.id, r]));

  // 1. Bubble tea & sugary drinks risk (0-100)
  // 0 -> 0, 1 -> 15, 2 -> 35, 3 -> 55, 5 -> 80, >=7 -> 100
  const teaRisk = clamp(
    habits.bubbleTeaPerWeek === 0
      ? 0
      : habits.bubbleTeaPerWeek === 1
      ? 15
      : habits.bubbleTeaPerWeek <= 3
      ? 20 + habits.bubbleTeaPerWeek * 12
      : 55 + (habits.bubbleTeaPerWeek - 3) * 11.5
  );

  // 2. Bedtime hour risk (21.0 - 26.5)
  // 21.5 - 23.0 -> 0-12; 23.5 -> 35; 24.0 -> 55; 25.0 -> 82; >=26.0 -> 100
  let bedtimeRisk = 0;
  if (habits.bedtimeHour <= 22.5) {
    bedtimeRisk = 0;
  } else if (habits.bedtimeHour <= 23.0) {
    bedtimeRisk = 15;
  } else if (habits.bedtimeHour <= 24.0) {
    bedtimeRisk = 15 + (habits.bedtimeHour - 23.0) * 42;
  } else {
    bedtimeRisk = 57 + (habits.bedtimeHour - 24.0) * 22;
  }
  bedtimeRisk = clamp(bedtimeRisk);

  // 3. Sleep duration risk
  // Optimal: 7.5 - 9.0 -> 0; 7.0 -> 20; 6.5 -> 40; 6.0 -> 62; <=5.0 -> 95; >9.5 -> 25
  let sleepRisk = 0;
  if (habits.sleepHours >= 7.5 && habits.sleepHours <= 9.0) {
    sleepRisk = 0;
  } else if (habits.sleepHours > 9.0) {
    sleepRisk = (habits.sleepHours - 9.0) * 30;
  } else if (habits.sleepHours >= 7.0) {
    sleepRisk = (7.5 - habits.sleepHours) * 40;
  } else if (habits.sleepHours >= 6.0) {
    sleepRisk = 20 + (7.0 - habits.sleepHours) * 44;
  } else {
    sleepRisk = 64 + (6.0 - habits.sleepHours) * 18;
  }
  sleepRisk = clamp(sleepRisk);

  // 4. Single-use plastic risk
  // 0 -> 0; 1 -> 28; 2 -> 50; 3 -> 72; >=5 -> 100
  const plasticRisk = clamp(
    habits.plasticPerDay === 0
      ? 0
      : habits.plasticPerDay === 1
      ? 28
      : habits.plasticPerDay === 2
      ? 50
      : 50 + (habits.plasticPerDay - 2) * 18
  );

  // 5. Exercise risk
  // >=45 -> 0; 30 -> 20; 20 -> 45; 10 -> 72; 0 -> 100
  let exerciseRisk = 0;
  if (habits.exerciseMinsPerDay >= 45) {
    exerciseRisk = 0;
  } else if (habits.exerciseMinsPerDay >= 30) {
    exerciseRisk = ((45 - habits.exerciseMinsPerDay) / 15) * 22;
  } else {
    exerciseRisk = 22 + ((30 - habits.exerciseMinsPerDay) / 30) * 78;
  }
  exerciseRisk = clamp(exerciseRisk);

  // 6. Screen time risk (recreational)
  // <=2.5 -> 0; 3.5 -> 25; 5.0 -> 55; 7.0 -> 82; >=9.0 -> 100
  let screenRisk = 0;
  if (habits.screenHoursPerDay <= 2.5) {
    screenRisk = 0;
  } else if (habits.screenHoursPerDay <= 5.0) {
    screenRisk = ((habits.screenHoursPerDay - 2.5) / 2.5) * 55;
  } else {
    screenRisk = 55 + ((habits.screenHoursPerDay - 5.0) / 4.0) * 45;
  }
  screenRisk = clamp(screenRisk);

  // 7. Water intake risk
  // 1.8 - 2.8 -> 0; 1.4 -> 30; 1.0 -> 62; <=0.6 -> 92
  let waterRisk = 0;
  if (habits.waterLitersPerDay >= 1.8 && habits.waterLitersPerDay <= 3.0) {
    waterRisk = 0;
  } else if (habits.waterLitersPerDay > 3.0) {
    waterRisk = 10;
  } else if (habits.waterLitersPerDay >= 1.4) {
    waterRisk = ((1.8 - habits.waterLitersPerDay) / 0.4) * 32;
  } else {
    waterRisk = 32 + ((1.4 - habits.waterLitersPerDay) / 1.0) * 68;
  }
  waterRisk = clamp(waterRisk);

  const buildDim = (
    id: HabitId,
    riskScoreRaw: number,
    currentDisplay: string,
    optimalDisplay: string,
    recSafe: string,
    recMod: string,
    recHigh: string,
    projectedGain: string
  ): DimensionRiskResult => {
    const riskScore = Math.round(riskScoreRaw);
    const { tier, label } = getTierFromRisk(riskScore);
    const ref = refMap[id];
    const recommendationBody =
      tier === 'safe' ? recSafe : tier === 'moderate' ? recMod : recHigh;
    const recommendationTitle =
      tier === 'safe'
        ? `Duy trì tốt: ${ref.shortTitle}`
        : tier === 'moderate'
        ? `Điều chỉnh sớm: ${ref.shortTitle}`
        : `Ưu tiên khắc phục: ${ref.shortTitle}`;

    return {
      id,
      title: ref.title,
      shortTitle: ref.shortTitle,
      riskScore,
      balanceScore: 100 - riskScore,
      tier,
      tierLabel: label,
      currentDisplay,
      optimalDisplay,
      recommendationTitle,
      recommendationBody,
      projectedGain,
      citation: ref.citation,
    };
  };

  // Annual projections from scientific constants
  const extraSugarKgPerYear = Number(
    ((habits.bubbleTeaPerWeek * 45 * 52) / 1000).toFixed(1)
  );
  const extraCaloriesPerYear = Math.round(habits.bubbleTeaPerWeek * 380 * 52);
  const runningKmToBurn = Math.round(extraCaloriesPerYear / 62); // ~62 kcal burned per km running
  const plasticItemsPerYear = Math.round(habits.plasticPerDay * 365);
  const plasticCo2KgPerYear = Number(((plasticItemsPerYear * 82.8) / 1000).toFixed(1));
  // WWF ~260g/year average when using regular bottled water/packaging; scaled by plasticPerDay
  const estimatedMicroplasticGramsPerYear = Math.round(habits.plasticPerDay * 65);
  const weeklySleepDebtHours = Number(
    (Math.max(0, 7.5 - habits.sleepHours) * 7).toFixed(1)
  );

  const dimensions: DimensionRiskResult[] = [
    buildDim(
      'bubbleTeaPerWeek',
      teaRisk,
      `${habits.bubbleTeaPerWeek} ly/tuần`,
      '0 – 1 ly/tuần',
      'Lượng đường từ đồ uống đang nằm trong ngưỡng an toàn của WHO (< 25 g đường tự do/ngày).',
      'Hãy giảm dần xuống tối đa 1 ly/tuần, chọn mức đường 30% và hạn chế topping trân châu đường đen.',
      `Cảnh báo nạp đường quá mức (~${extraSugarKgPerYear} kg đường/năm từ trà sữa). Hãy thay thế bằng trà không đường, nước ép tươi nguyên chất hoặc sữa hạt không đường.`,
      habits.bubbleTeaPerWeek > 1
        ? `Giảm còn 1 ly/tuần giúp cắt giảm ${(((habits.bubbleTeaPerWeek - 1) * 45 * 52) / 1000).toFixed(1)} kg đường/năm.`
        : 'Đang đạt ngưỡng tối ưu theo khuyến cáo WHO.'
    ),
    buildDim(
      'bedtimeHour',
      bedtimeRisk,
      formatBedtimeHour(habits.bedtimeHour),
      '22:00 – 23:00',
      'Giờ đi ngủ đồng bộ tốt với nhịp sinh học tiết Melatonin tự nhiên (22:00–02:00).',
      'Cố gắng đẩy giờ đi ngủ sớm hơn 30 phút và ngưng dùng điện thoại trước khi ngủ 30 phút.',
      'Thức khuya sau 00:00 làm suy giảm tái tạo tế bào thần kinh và tăng hormone stress Cortisol. Hãy thiết lập chuông báo "chuẩn bị ngủ" lúc 22:45.',
      habits.bedtimeHour > 23
        ? 'Ngủ trước 23:00 giúp tối ưu chu kỳ giấc ngủ sâu SWS và tăng khả năng ghi nhớ.'
        : 'Nhịp sinh học đang ở trạng thái cân bằng.'
    ),
    buildDim(
      'sleepHours',
      sleepRisk,
      `${habits.sleepHours.toFixed(1)} giờ/đêm`,
      '7.5 – 8.5 giờ/đêm',
      'Thời lượng ngủ đáp ứng đầy đủ nhu cầu phục hồi thể chất và củng cố trí nhớ theo AASM.',
      `Bạn đang thiếu nhẹ (~${weeklySleepDebtHours} giờ nợ ngủ/tuần). Hãy bổ sung giấc ngủ ngắn 20 phút buổi trưa hoặc ngủ sớm hơn 30 phút.`,
      `Thiếu ngủ nghiêm trọng (${weeklySleepDebtHours} giờ nợ ngủ/tuần) làm giảm tập trung và suy yếu miễn dịch. Cần ưu tiên ngủ đủ tối thiểu 7.5 giờ/đêm.`,
      habits.sleepHours < 7.5
        ? `Ngủ thêm ${Math.max(0.5, 7.5 - habits.sleepHours).toFixed(1)} giờ/đêm giúp xóa ${weeklySleepDebtHours} giờ nợ ngủ mỗi tuần.`
        : 'Thời lượng ngủ đạt chuẩn sinh lý.'
    ),
    buildDim(
      'plasticPerDay',
      plasticRisk,
      `${habits.plasticPerDay} sp/ngày`,
      '0 sp/ngày',
      'Tuyệt vời! Bạn hầu như không phát sinh rác thải nhựa dùng một lần và giảm thiểu tối đa rủi ro vi nhựa.',
      `Bạn đang thải ~${plasticItemsPerYear} sản phẩm nhựa/năm. Hãy mang theo bình giữ nhiệt cá nhân và túi vải khi đi học, đi làm.`,
      `Mức tiêu thụ nhựa cao (~${plasticItemsPerYear} sản phẩm/năm, tương đương ${plasticCo2KgPerYear} kg CO2e). Tránh tuyệt đối đựng đồ ăn/uống nóng trong hộp nhựa hoặc ly nhựa dùng 1 lần.`,
      habits.plasticPerDay > 0
        ? `Dùng bình cá nhân giúp giảm ${plasticItemsPerYear} đồ nhựa & ${plasticCo2KgPerYear} kg CO2e/năm.`
        : 'Giảm thiểu tối đa dấu chân rác thải nhựa.'
    ),
    buildDim(
      'exerciseMinsPerDay',
      exerciseRisk,
      `${habits.exerciseMinsPerDay} phút/ngày`,
      '≥ 45 phút/ngày',
      'Thời lượng vận động vượt chuẩn tối thiểu của WHO, giúp tăng cường tim mạch và giải tỏa căng thẳng.',
      'Hãy tăng thêm 15 phút đi bộ nhanh, đạp xe hoặc nhảy dây để đạt mốc 45 phút vận động mỗi ngày.',
      'Lối sống ít vận động làm tăng nguy cơ rối loạn chuyển hóa. Bắt đầu từ 20 phút đi bộ mỗi chiều và đứng dậy vươn vai sau mỗi 45 phút ngồi học.',
      habits.exerciseMinsPerDay < 45
        ? `Tăng lên 45 phút/ngày giúp đạt >300 phút/tuần theo ngưỡng bảo vệ tim mạch của WHO.`
        : 'Duy trì đều đặn giúp bảo vệ hệ tim mạch.'
    ),
    buildDim(
      'screenHoursPerDay',
      screenRisk,
      `${habits.screenHoursPerDay.toFixed(1)} giờ/ngày`,
      '≤ 2.5 giờ/ngày',
      'Thời gian giải trí trước màn hình hợp lý, giảm áp lực lên võng mạc và không cản trở vận động.',
      'Áp dụng quy tắc 20-20-20 (mỗi 20 phút nhìn xa 6 m trong 20 giây) và bật lọc ánh sáng xanh sau 21:00.',
      'Thời gian màn hình quá cao gây mỏi mắt điều tiết và rút ngắn giấc ngủ. Hãy đặt giới hạn ứng dụng mạng xã hội xuống dưới 2.5 giờ/ngày.',
      habits.screenHoursPerDay > 2.5
        ? `Giảm ${(habits.screenHoursPerDay - 2.5).toFixed(1)} giờ màn hình/ngày giúp tiết kiệm ~${Math.round((habits.screenHoursPerDay - 2.5) * 365)} giờ/năm cho vận động & nghỉ ngơi.`
        : 'Bảo vệ thị lực và chất lượng giấc ngủ tốt.'
    ),
    buildDim(
      'waterLitersPerDay',
      waterRisk,
      `${habits.waterLitersPerDay.toFixed(1)} lít/ngày`,
      '1.8 – 2.5 lít/ngày',
      'Lượng nước lọc cung cấp đầy đủ cho quá trình trao đổi chất, lọc thận và giữ ẩm niêm mạc.',
      'Hãy đặt bình nước 500 ml ngay trên bàn học và uống rải đều 4 bình trong ngày.',
      'Cơ thể đang thiếu nước rõ rệt, dễ gây đau đầu, mệt mỏi và tăng cảm giác thèm đồ ngọt. Uống ngay 1 ly nước lọc sau khi thức dậy và trước mỗi bữa ăn.',
      habits.waterLitersPerDay < 1.8
        ? 'Bổ sung đủ 2.0 lít/ngày giúp cải thiện sự tỉnh táo và chức năng thận.'
        : 'Lượng nước nạp vào đạt chuẩn Bộ Y tế.'
    ),
  ];

  // Weighted Health Risk (6 dimensions excluding plastic, weighted by clinical impact)
  const healthRiskScore = Math.round(
    teaRisk * 0.22 +
      bedtimeRisk * 0.16 +
      sleepRisk * 0.22 +
      exerciseRisk * 0.16 +
      screenRisk * 0.12 +
      waterRisk * 0.12
  );

  // Eco Risk (plastic primary + indirect dietary/screen energy footprint)
  const ecoRiskScore = Math.round(plasticRisk * 0.8 + teaRisk * 0.15 + screenRisk * 0.05);

  // Overall composite score
  const overallRiskScore = Math.round(healthRiskScore * 0.72 + ecoRiskScore * 0.28);
  const { tier: overallTier, label: overallTierLabel } = getTierFromRisk(overallRiskScore);

  let overallSummary = '';
  if (overallTier === 'safe') {
    overallSummary =
      'Các chỉ số thói quen hàng ngày của bạn đang cân bằng và tiệm cận chuẩn khuyến nghị của WHO và UNEP.';
  } else if (overallTier === 'moderate') {
    overallSummary =
      'Lối sống có một số yếu tố rủi ro tích lũy về đường, giấc ngủ hoặc rác thải nhựa. Cần điều chỉnh sớm để tránh hệ lụy dài hạn.';
  } else {
    overallSummary =
      'Mức độ rủi ro sức khỏe và áp lực môi trường đang ở ngưỡng báo động. Cần ưu tiên thay đổi ngay 2–3 thói quen có điểm cảnh báo cao nhất.';
  }

  const prioritizedRecommendations = [...dimensions].sort(
    (a, b) => b.riskScore - a.riskScore
  );

  return {
    overallRiskScore,
    overallTier,
    overallTierLabel,
    overallSummary,
    healthRiskScore,
    ecoRiskScore,
    dimensions,
    prioritizedRecommendations,
    annualProjection: {
      extraSugarKgPerYear,
      extraCaloriesPerYear,
      runningKmToBurn,
      plasticItemsPerYear,
      plasticCo2KgPerYear,
      estimatedMicroplasticGramsPerYear,
      weeklySleepDebtHours,
    },
  };
}
