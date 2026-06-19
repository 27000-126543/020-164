import type {
  Level,
  PackageConfig,
  ScoreResult,
  ScoreDimension,
  AdjustmentSuggestion,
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
  config: PackageConfig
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
  };
}
