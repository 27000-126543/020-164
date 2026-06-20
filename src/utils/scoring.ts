import type {
  Level,
  PackageConfig,
  ScoreResult,
  ScoreDimension,
  AdjustmentSuggestion,
  TrainingGoal,
  GoalCoaching,
} from "@/types";
import { getItemById } from "@/data/items";

const DIMENSION_LABELS: Record<ScoreDimension, string> = {
  profit: "利润合理性",
  clarity: "患者易懂性",
  executability: "医生可执行性",
  commitment: "承诺清晰度",
};

export function calculateScore(
  level: Level,
  config: PackageConfig,
  trainingGoal: TrainingGoal = "none"
): ScoreResult {
  const totalCost = config.items.reduce((sum, pi) => {
    const item = getItemById(pi.itemId);
    return sum + (item ? item.cost * pi.quantity : 0);
  }, 0);

  const totalSuggested = config.items.reduce((sum, pi) => {
    const item = getItemById(pi.itemId);
    return sum + (item ? item.suggestedPrice * pi.quantity : 0);
  }, 0);

  const profit = Math.max(0, config.activityPrice - totalCost);
  const profitMargin = totalCost > 0 ? profit / totalCost : 0;

  const priceInRange =
    config.activityPrice >= level.idealPriceRange.min &&
    config.activityPrice <= level.idealPriceRange.max;

  const discount =
    config.originalPrice > 0
      ? (config.originalPrice - config.activityPrice) / config.originalPrice
      : 0;

  const itemCount = config.items.reduce((sum, pi) => sum + pi.quantity, 0);

  // 1. 利润合理性评分 (0-100)
  let profitScore = 50;
  const profitFeedback: string[] = [];
  const profitSuggestions: AdjustmentSuggestion[] = [];

  if (config.activityPrice < totalCost) {
    profitScore = 0;
    profitFeedback.push("活动价低于总成本，将直接亏损！");
    profitSuggestions.push({
      id: "p-1",
      dimension: "profit",
      dimensionLabel: DIMENSION_LABELS.profit,
      priority: "high",
      title: "立即提高活动价",
      description: `当前活动价 ¥${config.activityPrice} 低于成本 ¥${totalCost}，每卖出一单就亏损。`,
      action: `建议将活动价调到至少 ¥${totalCost}，或精简高成本项目`,
      expectedGain: 30,
    });
  } else if (profitMargin < 0.1) {
    profitScore = 30;
    profitFeedback.push("利润率不足10%，难以覆盖运营成本");
    profitSuggestions.push({
      id: "p-2",
      dimension: "profit",
      dimensionLabel: DIMENSION_LABELS.profit,
      priority: "high",
      title: "利润率太薄，需要调整",
      description: `当前毛利率仅 ${(profitMargin * 100).toFixed(0)}%，无法覆盖房租和人工成本。`,
      action: `建议将活动价提高 10%-20%，或考虑去掉 1 个高成本项目`,
      expectedGain: 20,
    });
  } else if (profitMargin < 0.3) {
    profitScore = 55;
    profitFeedback.push("利润率偏低，可考虑略微提价或精简项目");
    profitSuggestions.push({
      id: "p-3",
      dimension: "profit",
      dimensionLabel: DIMENSION_LABELS.profit,
      priority: "medium",
      title: "利润率有提升空间",
      description: `毛利率 ${(profitMargin * 100).toFixed(0)}% 偏薄，还有优化余地。`,
      action: `可将活动价上调至理想区间上限附近 ¥${level.idealPriceRange.max}`,
      expectedGain: 10,
    });
  } else if (profitMargin < 0.6) {
    profitScore = 85;
    profitFeedback.push("利润率合理，既有吸引力也有利润空间");
  } else if (profitMargin < 1) {
    profitScore = 75;
    profitFeedback.push("利润率不错，但需注意患者对价格的敏感度");
    profitSuggestions.push({
      id: "p-4",
      dimension: "profit",
      dimensionLabel: DIMENSION_LABELS.profit,
      priority: "low",
      title: "利润率偏高，注意性价比感知",
      description: `毛利率达到 ${(profitMargin * 100).toFixed(0)}%，患者可能会觉得"贵"。`,
      action: `可增加 1-2 个赠品或服务项目，提升 perceived value`,
      expectedGain: 5,
    });
  } else {
    profitScore = 55;
    profitFeedback.push("利润率过高，可能让患者觉得性价比不足");
    profitSuggestions.push({
      id: "p-5",
      dimension: "profit",
      dimensionLabel: DIMENSION_LABELS.profit,
      priority: "medium",
      title: "价格虚高，有降价空间",
      description: `毛利率超过 ${(profitMargin * 100).toFixed(0)}%，患者很容易货比三家发现。`,
      action: `建议降价到 ¥${Math.round(totalCost * 1.5)} 左右，增加吸引力`,
      expectedGain: 15,
    });
  }

  if (priceInRange) {
    profitScore = Math.min(100, profitScore + 10);
    profitFeedback.push("活动价格处于该场景的理想区间");
  } else {
    profitScore = Math.max(0, profitScore - 15);
    if (config.activityPrice < level.idealPriceRange.min) {
      profitFeedback.push(
        `价格偏低（建议 ${level.idealPriceRange.min}-${level.idealPriceRange.max}元），可能吸引过多低价值客户`
      );
      profitSuggestions.push({
        id: "p-6",
        dimension: "profit",
        dimensionLabel: DIMENSION_LABELS.profit,
        priority: "high",
        title: "价格低于场景基准",
        description: `此场景的理想价格是 ¥${level.idealPriceRange.min}-${level.idealPriceRange.max}，当前价格过低会吸引薅羊毛客户。`,
        action: `将活动价提高到 ¥${level.idealPriceRange.min} 以上，筛选真正有需求的患者`,
        expectedGain: 15,
      });
    } else {
      profitFeedback.push(
        `价格偏高（建议 ${level.idealPriceRange.min}-${level.idealPriceRange.max}元），可能超出目标患者的心理预期`
      );
      profitSuggestions.push({
        id: "p-7",
        dimension: "profit",
        dimensionLabel: DIMENSION_LABELS.profit,
        priority: "high",
        title: "价格超出目标客户承受力",
        description: `此场景的理想价格是 ¥${level.idealPriceRange.min}-${level.idealPriceRange.max}，当前价格可能让目标患者犹豫。`,
        action: `将活动价降到 ¥${level.idealPriceRange.max} 以下，或增加高价值赠品`,
        expectedGain: 15,
      });
    }
  }

  // 2. 患者易懂性评分 (0-100)
  let clarityScore = 50;
  const clarityFeedback: string[] = [];
  const claritySuggestions: AdjustmentSuggestion[] = [];

  if (itemCount === 0) {
    clarityScore = 0;
    clarityFeedback.push("套餐中没有任何项目");
    claritySuggestions.push({
      id: "c-1",
      dimension: "clarity",
      dimensionLabel: DIMENSION_LABELS.clarity,
      priority: "high",
      title: "套餐是空的！",
      description: "没有任何项目的套餐无法吸引患者。",
      action: `从项目池中添加 2-3 个核心项目作为套餐基础`,
      expectedGain: 40,
    });
  } else if (itemCount <= 3) {
    clarityScore = 90;
    clarityFeedback.push("项目数量适中，患者容易理解");
  } else if (itemCount <= 5) {
    clarityScore = 70;
    clarityFeedback.push("项目略多，但还在可接受范围");
    claritySuggestions.push({
      id: "c-2",
      dimension: "clarity",
      dimensionLabel: DIMENSION_LABELS.clarity,
      priority: "medium",
      title: "项目偏多，可精简",
      description: `共 ${itemCount} 个项目，患者很难快速感知核心价值。`,
      action: `建议去掉 1-2 个边缘项目，保留最有吸引力的 2-3 个`,
      expectedGain: 10,
    });
  } else {
    clarityScore = 45;
    clarityFeedback.push("项目太多太杂，患者难以快速感知价值");
    claritySuggestions.push({
      id: "c-3",
      dimension: "clarity",
      dimensionLabel: DIMENSION_LABELS.clarity,
      priority: "high",
      title: "项目数量严重超标",
      description: `共 ${itemCount} 个项目，患者看了就头晕，根本记不住。`,
      action: `精简到 3 个核心项目以内，其他可以作为升级选项单独销售`,
      expectedGain: 25,
    });
  }

  if (config.originalPrice <= config.activityPrice) {
    clarityScore = Math.max(0, clarityScore - 30);
    clarityFeedback.push("原价需要大于活动价，否则没有优惠感");
    claritySuggestions.push({
      id: "c-4",
      dimension: "clarity",
      dimensionLabel: DIMENSION_LABELS.clarity,
      priority: "high",
      title: "没有优惠感！",
      description: `原价 ¥${config.originalPrice} 不高于活动价 ¥${config.activityPrice}，完全没有"买到便宜"的感觉。`,
      action: `将原价提高到活动价的 2-2.5 倍，即 ¥${config.activityPrice * 2} 左右`,
      expectedGain: 20,
    });
  } else if (discount < 0.2) {
    clarityScore = Math.max(0, clarityScore - 10);
    clarityFeedback.push("折扣力度不足（低于8折），吸引力不够");
    claritySuggestions.push({
      id: "c-5",
      dimension: "clarity",
      dimensionLabel: DIMENSION_LABELS.clarity,
      priority: "medium",
      title: "折扣不给力",
      description: `当前仅 ${(discount * 10).toFixed(1)} 折，吸引力不足。`,
      action: `降低活动价或提高原价，做到 5-6 折左右最有吸引力`,
      expectedGain: 8,
    });
  } else if (discount < 0.5) {
    clarityFeedback.push("折扣力度适中，有一定吸引力");
  } else if (discount < 0.7) {
    clarityScore = Math.min(100, clarityScore + 10);
    clarityFeedback.push("4-6折的优惠力度最能吸引患者关注");
  } else {
    clarityScore = Math.max(0, clarityScore - 5);
    clarityFeedback.push("折扣超过7折可能让患者怀疑质量");
    claritySuggestions.push({
      id: "c-6",
      dimension: "clarity",
      dimensionLabel: DIMENSION_LABELS.clarity,
      priority: "low",
      title: "折扣太大，有质量疑虑",
      description: `${(discount * 10).toFixed(1)} 折太狠了，患者会想"是不是材料不好"。`,
      action: `适当提高活动价，把折扣控制在 5-6 折区间`,
      expectedGain: 5,
    });
  }

  if (config.gifts.length >= 1 && config.gifts.length <= 3) {
    clarityScore = Math.min(100, clarityScore + 5);
    clarityFeedback.push("赠品数量恰当，增加了价值感");
  } else if (config.gifts.length > 3) {
    clarityFeedback.push("赠品过多反而稀释了主套餐的价值");
    claritySuggestions.push({
      id: "c-7",
      dimension: "clarity",
      dimensionLabel: DIMENSION_LABELS.clarity,
      priority: "low",
      title: "赠品喧宾夺主",
      description: `${config.gifts.length} 个赠品太多，患者注意力从套餐移开了。`,
      action: `只保留 1-2 个最有价值感的赠品`,
      expectedGain: 5,
    });
  } else if (config.gifts.length === 0) {
    claritySuggestions.push({
      id: "c-8",
      dimension: "clarity",
      dimensionLabel: DIMENSION_LABELS.clarity,
      priority: "medium",
      title: "可以加个小赠品",
      description: "没有赠品的套餐少了一点「占便宜」的感觉。",
      action: `从可用赠品中选 1-2 个加进去，提升整体价值感`,
      expectedGain: 8,
    });
  }

  // 3. 医生可执行性评分 (0-100)
  let executabilityScore = 60;
  const executabilityFeedback: string[] = [];
  const executabilitySuggestions: AdjustmentSuggestion[] = [];

  const totalDuration = config.items.reduce((sum, pi) => {
    const item = getItemById(pi.itemId);
    return sum + (item ? item.durationMin * pi.quantity : 0);
  }, 0);

  if (totalDuration === 0) {
    executabilityScore = 0;
    executabilityFeedback.push("没有项目内容");
  } else if (totalDuration <= 30) {
    executabilityScore = 90;
    executabilityFeedback.push("诊疗时长较短，适合快速获客和批量接待");
  } else if (totalDuration <= 60) {
    executabilityScore = 80;
    executabilityFeedback.push("诊疗时长合理，医生可以充分服务每位患者");
  } else if (totalDuration <= 90) {
    executabilityScore = 65;
    executabilityFeedback.push("时长偏长，需要合理安排医生排班");
    executabilitySuggestions.push({
      id: "e-1",
      dimension: "executability",
      dimensionLabel: DIMENSION_LABELS.executability,
      priority: "medium",
      title: "套餐耗时偏长",
      description: `预计 ${totalDuration} 分钟，影响每日接待量。`,
      action: `可考虑拆分套餐，将耗时项目作为二次到店项目`,
      expectedGain: 8,
    });
  } else {
    executabilityScore = 40;
    executabilityFeedback.push("时长超过90分钟，严重影响门诊接待量");
    executabilitySuggestions.push({
      id: "e-2",
      dimension: "executability",
      dimensionLabel: DIMENSION_LABELS.executability,
      priority: "high",
      title: "套餐时间过长",
      description: `${totalDuration} 分钟太长了，一天做不了几个病人。`,
      action: `精简到 60 分钟以内，长项目留做后续升级销售`,
      expectedGain: 25,
    });
  }

  if (config.followUpCount === 0) {
    executabilityScore = Math.max(0, executabilityScore - 10);
    executabilityFeedback.push("没有复诊设计，浪费了二次销售机会");
    executabilitySuggestions.push({
      id: "e-3",
      dimension: "executability",
      dimensionLabel: DIMENSION_LABELS.executability,
      priority: "high",
      title: "没有复诊设计",
      description: "患者做完就走了，医生没有跟进转化其他项目的机会。",
      action: `至少设置 1 次复诊，最好 2 次，增加转化窗口`,
      expectedGain: 15,
    });
  } else if (config.followUpCount <= 2) {
    executabilityScore = Math.min(100, executabilityScore + 10);
    executabilityFeedback.push("复诊次数合理，给了医生跟进转化的空间");
  } else if (config.followUpCount <= 4) {
    executabilityFeedback.push("复诊次数较多，需注意避免让患者反感");
    executabilitySuggestions.push({
      id: "e-4",
      dimension: "executability",
      dimensionLabel: DIMENSION_LABELS.executability,
      priority: "low",
      title: "复诊可以精简",
      description: `${config.followUpCount} 次复诊偏多，患者可能不耐烦。`,
      action: `减少到 1-2 次，重点放在转化效率最高的那次`,
      expectedGain: 5,
    });
  } else {
    executabilityScore = Math.max(0, executabilityScore - 20);
    executabilityFeedback.push("复诊次数过多，患者依从性会显著降低");
    executabilitySuggestions.push({
      id: "e-5",
      dimension: "executability",
      dimensionLabel: DIMENSION_LABELS.executability,
      priority: "high",
      title: "复诊太多患者会烦",
      description: `${config.followUpCount} 次复诊，患者来两次就不想来了。`,
      action: `大幅减少到 2 次以内，每次都要有明确的诊疗目的`,
      expectedGain: 20,
    });
  }

  // 4. 承诺清晰度评分 (0-100)
  let commitmentScore = 70;
  const commitmentFeedback: string[] = [];
  const commitmentSuggestions: AdjustmentSuggestion[] = [];

  const hasFillingOrImplant = config.items.some((pi) => {
    const item = getItemById(pi.itemId);
    return item && (item.category === "filling" || item.category === "implant");
  });

  if (hasFillingOrImplant) {
    const quantity = config.items
      .filter((pi) => {
        const item = getItemById(pi.itemId);
        return item && (item.category === "filling" || item.category === "implant");
      })
      .reduce((sum, pi) => sum + pi.quantity, 0);

    if (quantity <= 1) {
      commitmentScore = Math.min(100, commitmentScore + 5);
      commitmentFeedback.push("修复类项目数量明确，避免了后续纠纷");
    } else {
      commitmentScore = Math.max(0, commitmentScore - 20);
      commitmentFeedback.push("补牙/种植等项目含数量，需在详情页明确说明「单颗」，否则易引发投诉");
      commitmentSuggestions.push({
        id: "m-1",
        dimension: "commitment",
        dimensionLabel: DIMENSION_LABELS.commitment,
        priority: "high",
        title: "数量类项目有纠纷风险",
        description: `补牙/种植共 ${quantity} 颗，患者可能以为"全包"。`,
        action: `明确标注"单颗"字样，或改为 1 颗套餐，其余单独收费`,
        expectedGain: 15,
      });
    }
  } else {
    commitmentFeedback.push("套餐不含容易产生歧义的数量类项目");
  }

  if (config.gifts.length >= 1) {
    const hasHighValueGift = config.gifts.some(
      (g) => g.includes("年卡") || g.includes("终身") || g.includes("质保")
    );
    if (hasHighValueGift) {
      commitmentScore = Math.min(100, commitmentScore + 10);
      commitmentFeedback.push("高价值赠品（如质保/年卡）增强了患者信任");
    } else {
      commitmentSuggestions.push({
        id: "m-2",
        dimension: "commitment",
        dimensionLabel: DIMENSION_LABELS.commitment,
        priority: "medium",
        title: "可增加信任类赠品",
        description: "目前的赠品没有体现出长期保障承诺。",
        action: `如果有质保/年卡类赠品，加进去能显著增强患者信心`,
        expectedGain: 8,
      });
    }
  }

  if (config.originalPrice < totalSuggested) {
    commitmentScore = Math.max(0, commitmentScore - 15);
    commitmentFeedback.push("「原价」低于项目建议售价之和，有虚假标价风险");
    commitmentSuggestions.push({
      id: "m-3",
      dimension: "commitment",
      dimensionLabel: DIMENSION_LABELS.commitment,
      priority: "high",
      title: "原价有虚假标价嫌疑",
      description: `原价 ¥${config.originalPrice} 低于各项目建议售价之和 ¥${totalSuggested}。`,
      action: `将原价提高到至少 ¥${totalSuggested}，最好是 ¥${Math.round(totalSuggested * 1.2)}`,
      expectedGain: 15,
    });
  } else if (config.originalPrice > totalSuggested * 1.5) {
    commitmentScore = Math.max(0, commitmentScore - 10);
    commitmentFeedback.push("「原价」虚高过多，可能被认定为价格欺诈");
    commitmentSuggestions.push({
      id: "m-4",
      dimension: "commitment",
      dimensionLabel: DIMENSION_LABELS.commitment,
      priority: "medium",
      title: "原价虚高有法律风险",
      description: `原价 ¥${config.originalPrice} 是项目建议价的 ${(config.originalPrice / totalSuggested).toFixed(1)} 倍，太离谱了。`,
      action: `将原价降到 ¥${Math.round(totalSuggested * 1.3)} 以内`,
      expectedGain: 10,
    });
  } else {
    commitmentFeedback.push("原价设置合理，符合真实定价逻辑");
  }

  const scores = {
    profit: Math.round(profitScore),
    clarity: Math.round(clarityScore),
    executability: Math.round(executabilityScore),
    commitment: Math.round(commitmentScore),
  };

  const total = Math.round(
    (scores.profit + scores.clarity + scores.executability + scores.commitment) /
      4
  );

  const dims: ScoreDimension[] = ["profit", "clarity", "executability", "commitment"];
  let topPriority: ScoreDimension = "profit";
  let minScore = 100;
  dims.forEach((d) => {
    if (scores[d] < minScore) {
      minScore = scores[d];
      topPriority = d;
    }
  });

  const allSuggestions = [
    ...profitSuggestions,
    ...claritySuggestions,
    ...executabilitySuggestions,
    ...commitmentSuggestions,
  ]
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return b.expectedGain - a.expectedGain;
    })
    .slice(0, 3);

  return {
    ...scores,
    total,
    feedback: {
      profit: profitFeedback.join(""),
      clarity: clarityFeedback.join(""),
      executability: executabilityFeedback.join(""),
      commitment: commitmentFeedback.join(""),
    },
    topPriority,
    topPriorityLabel: DIMENSION_LABELS[topPriority],
    suggestions: allSuggestions,
    goalCoaching:
      trainingGoal !== "none"
        ? generateGoalCoaching(
            trainingGoal,
            scores[trainingGoal],
            level,
            config,
            totalCost,
            totalSuggested
          )
        : undefined,
  };
}

function generateGoalCoaching(
  goal: Exclude<TrainingGoal, "none">,
  score: number,
  level: Level,
  config: PackageConfig,
  totalCost: number,
  totalSuggested: number
): GoalCoaching {
  const profit = Math.max(0, config.activityPrice - totalCost);
  const profitMargin = totalCost > 0 ? profit / totalCost : 0;
  const discount =
    config.originalPrice > 0
      ? (config.originalPrice - config.activityPrice) / config.originalPrice
      : 0;
  const itemCount = config.items.reduce((sum, pi) => sum + pi.quantity, 0);

  let verdict: GoalCoaching["verdict"];
  let verdictLabel: string;
  if (score >= 85) {
    verdict = "excellent";
    verdictLabel = "优秀";
  } else if (score >= 65) {
    verdict = "good";
    verdictLabel = "良好";
  } else if (score >= 40) {
    verdict = "needs_work";
    verdictLabel = "需加强";
  } else {
    verdict = "weak";
    verdictLabel = "薄弱";
  }

  const coachingData: Record<
    Exclude<TrainingGoal, "none">,
    {
      summaries: Record<GoalCoaching["verdict"], string>;
      rootCauses: string[];
      nextSteps: string[];
      practiceTips: string[];
    }
  > = {
    profit: {
      summaries: {
        excellent: "利润设计非常合理！定价区间精准，毛利率健康，既能吸引患者又能保障诊所利润。",
        good: "利润设计基本合理，但还有优化空间，可以微调价格或精简成本结构。",
        needs_work: "利润设计有明显短板，需要重点关注定价策略和成本控制。",
        weak: "利润设计存在严重问题，要么亏损要么定价偏离场景太远，必须重新设计。",
      },
      rootCauses: [
        config.activityPrice < totalCost
          ? `活动价 ¥${config.activityPrice} 低于成本 ¥${totalCost}，每单都在亏钱`
          : profitMargin < 0.1
          ? `毛利率仅 ${(profitMargin * 100).toFixed(0)}%，无法覆盖房租和人工等固定成本`
          : profitMargin > 1
          ? `毛利率超过100%，价格虚高，患者大概率会货比三家`
          : `定价偏离理想区间 ¥${level.idealPriceRange.min}-${level.idealPriceRange.max}，与目标患者消费力不匹配`,
        config.activityPrice < level.idealPriceRange.min
          ? "价格太低会吸引薅羊毛用户，浪费医疗资源"
          : config.activityPrice > level.idealPriceRange.max
          ? "价格过高超出了目标患者的心理预期"
          : "价格在合理区间但项目成本结构需要优化",
      ],
      nextSteps: [
        profitMargin < 0.1
          ? `将活动价调到 ¥${Math.round(totalCost * 1.5)} 以上确保基本利润`
          : `把价格调整到 ¥${level.idealPriceRange.min}-${level.idealPriceRange.max} 区间`,
        profitMargin > 0.6
          ? "考虑增加1-2个高价值赠品提升性价比感知"
          : "检查是否可以替换高成本项目为低成本高感知价值的项目",
      ],
      practiceTips: [
        "利润训练的核心公式：活动价 = 成本 x (1.5~2.5)，再根据场景调整",
        "记住四种场景的理想价格区间，社区引流低价走量，高端门诊溢价服务",
        "下次练习先算成本再定价，养成先保本再优化的习惯",
      ],
    },
    clarity: {
      summaries: {
        excellent: "套餐呈现非常清晰！项目精简、折扣有力、赠品得当，患者一眼就能看懂价值。",
        good: "套餐呈现基本清晰，但可以进一步精简项目或优化折扣力度。",
        needs_work: "套餐呈现不够清晰，项目过多或折扣力度不足，患者很难快速感知价值。",
        weak: "套餐呈现混乱，要么项目太多太杂，要么完全没有优惠感，患者看了就走。",
      },
      rootCauses: [
        itemCount > 5
          ? `${itemCount}个项目太多，患者记不住也看不懂，信息过载`
          : itemCount > 3
          ? `${itemCount}个项目略多，核心价值被稀释`
          : itemCount === 0
          ? "套餐里没有任何项目，无法呈现"
          : "项目数量合适，但其他因素影响了易懂性",
        config.originalPrice <= config.activityPrice
          ? "原价没有大于活动价，完全没有「买到便宜」的感觉"
          : discount < 0.2
          ? `仅 ${(discount * 10).toFixed(1)} 折，优惠力度不够吸引眼球`
          : discount > 0.7
          ? `${(discount * 10).toFixed(1)} 折太狠了，患者会怀疑质量`
          : "折扣力度在合理区间",
        config.gifts.length === 0
          ? "没有赠品，缺少「占便宜」的感觉"
          : config.gifts.length > 3
          ? `${config.gifts.length}个赠品太多，反而分散注意力`
          : "赠品设置合理",
      ],
      nextSteps: [
        itemCount > 3
          ? "精简到2-3个核心项目，其他做升级选项"
          : "项目数量OK，重点优化价格呈现",
        config.originalPrice <= config.activityPrice
          ? `将原价设为活动价的2-2.5倍（约 ¥${config.activityPrice * 2}）`
          : discount < 0.2
          ? "加大折扣力度，做到5-6折最吸引人"
          : "调整折扣到5-6折的甜蜜区间",
      ],
      practiceTips: [
        "易懂性的黄金法则：3个以内项目 + 5-6折 + 1-2个赠品 = 最清晰套餐",
        "站在患者角度：你能在3秒内说清楚这个套餐值在哪吗？",
        "下次练习先写一句套餐卖点，如果写不出来说明项目太多了",
      ],
    },
    executability: {
      summaries: {
        excellent: "方案执行性极佳！时长合理、复诊设计到位，医生可以高效落地。",
        good: "方案执行性基本可行，但时长或复诊设计还有优化空间。",
        needs_work: "方案执行性较差，时长过长或复诊设计不合理，影响门诊接待量。",
        weak: "方案几乎无法执行，时长严重超标或缺少复诊设计，落地困难。",
      },
      rootCauses: [
        (() => {
          const dur = config.items.reduce((s, pi) => {
            const it = getItemById(pi.itemId);
            return s + (it ? it.durationMin * pi.quantity : 0);
          }, 0);
          return dur > 90
            ? `总时长${dur}分钟太长，一个上午做不了几单`
            : dur > 60
            ? `总时长${dur}分钟偏长，需要优化排班`
            : "时长控制合理";
        })(),
        config.followUpCount === 0
          ? "没有复诊设计，患者做完就走了，浪费二次销售机会"
          : config.followUpCount > 4
          ? `${config.followUpCount}次复诊太多，患者依从性会急剧下降`
          : "复诊次数合理",
        level.storeContext.doctorSchedule.availableSlotsPerDay < 15
          ? "门店号源紧张，套餐必须控制在短时间内完成"
          : "号源充裕，可以安排较长时间的套餐",
      ],
      nextSteps: [
        (() => {
          const dur = config.items.reduce((s, pi) => {
            const it = getItemById(pi.itemId);
            return s + (it ? it.durationMin * pi.quantity : 0);
          }, 0);
          return dur > 60
            ? "把耗时项目拆分成两次到店，单次控制在45分钟内"
            : "时长OK，关注复诊设计优化";
        })(),
        config.followUpCount === 0
          ? "设置1-2次复诊，给医生创造跟进转化机会"
          : config.followUpCount > 4
          ? "减少到2次复诊以内，每次都要有明确诊疗目的"
          : "复诊设计OK，确保每次复诊都有转化触点",
      ],
      practiceTips: [
        "执行性的核心：单次时长不超过45分钟，复诊2次以内，每次都是转化机会",
        "记住：复诊不是为了「检查」，而是为了发现新的需求并推荐升级",
        "下次练习时先看号源数，号少的门店必须做短平快套餐",
      ],
    },
    commitment: {
      summaries: {
        excellent: "承诺设计清晰可信！原价真实、数量明确、赠品有保障感，患者信任度高。",
        good: "承诺设计基本合理，但原价或赠品设置还有改进空间。",
        needs_work: "承诺设计存在明显问题，原价虚高或数量模糊，有引发投诉的风险。",
        weak: "承诺设计严重不足，可能被认定为虚假宣传或引发消费纠纷。",
      },
      rootCauses: [
        config.originalPrice < totalSuggested
          ? `原价 ¥${config.originalPrice} 低于项目建议价之和 ¥${totalSuggested}，有虚假标价嫌疑`
          : config.originalPrice > totalSuggested * 1.5
          ? `原价是建议价的 ${(config.originalPrice / totalSuggested).toFixed(1)} 倍，虚标太明显`
          : "原价设置在合理范围",
        (() => {
          const hasQty = config.items.some((pi) => {
            const it = getItemById(pi.itemId);
            return it && (it.category === "filling" || it.category === "implant");
          });
          const qty = config.items
            .filter((pi) => {
              const it = getItemById(pi.itemId);
              return it && (it.category === "filling" || it.category === "implant");
            })
            .reduce((s, pi) => s + pi.quantity, 0);
          return hasQty && qty > 1
            ? `补牙/种植共${qty}颗未标注「单颗」，患者以为全包`
            : "数量类项目处理得当";
        })(),
        config.gifts.length > 0 &&
        !config.gifts.some((g) => g.includes("质保") || g.includes("年卡") || g.includes("终身"))
          ? "赠品缺少长期保障类项目（质保/年卡），患者安全感不足"
          : "赠品增加了信任感",
      ],
      nextSteps: [
        config.originalPrice < totalSuggested
          ? `将原价提高到至少 ¥${totalSuggested}，最好 ¥${Math.round(totalSuggested * 1.2)}`
          : config.originalPrice > totalSuggested * 1.5
          ? `将原价降到 ¥${Math.round(totalSuggested * 1.3)} 以内`
          : "原价设置合理，关注其他承诺细节",
        (() => {
          const hasQty = config.items.some((pi) => {
            const it = getItemById(pi.itemId);
            return it && (it.category === "filling" || it.category === "implant");
          });
          return hasQty
            ? "在套餐名称或详情中明确标注「单颗」字样，避免纠纷"
            : "无数量类项目风险，关注赠品可信度";
        })(),
      ],
      practiceTips: [
        "承诺性的底线：原价必须 >= 所有项目建议价之和，否则就是虚假标价",
        "补牙/种植套餐必须标注「单颗」，这是最容易被投诉的点",
        "下次练习加一个质保类赠品（如「1年质保」），成本不高但信任感暴增",
      ],
    },
  };

  const data = coachingData[goal];
  return {
    goal,
    score,
    verdict,
    verdictLabel,
    summary: data.summaries[verdict],
    rootCause: data.rootCauses.filter((c) => !c.endsWith("合理") && !c.endsWith("得当") && !c.endsWith("OK") && c !== "赠品增加了信任感" && !c.includes("合理区间") && !c.includes("合理范围")).join("；") || "整体表现不错，继续保持",
    nextStep: data.nextSteps.filter((s) => !s.includes("OK")).join("；") || "当前维度已经做得不错，可以尝试挑战更高分数",
    practiceTip: data.practiceTips.join("；"),
  };
}
