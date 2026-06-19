import type { Level, PackageConfig, ScoreResult } from "@/types";
import { getItemById } from "@/data/items";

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

  if (config.activityPrice < totalCost) {
    profitScore = 0;
    profitFeedback.push("活动价低于总成本，将直接亏损！");
  } else if (profitMargin < 0.1) {
    profitScore = 30;
    profitFeedback.push("利润率不足10%，难以覆盖运营成本");
  } else if (profitMargin < 0.3) {
    profitScore = 55;
    profitFeedback.push("利润率偏低，可考虑略微提价或精简项目");
  } else if (profitMargin < 0.6) {
    profitScore = 85;
    profitFeedback.push("利润率合理，既有吸引力也有利润空间");
  } else if (profitMargin < 1) {
    profitScore = 75;
    profitFeedback.push("利润率不错，但需注意患者对价格的敏感度");
  } else {
    profitScore = 55;
    profitFeedback.push("利润率过高，可能让患者觉得性价比不足");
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
    } else {
      profitFeedback.push(
        `价格偏高（建议 ${level.idealPriceRange.min}-${level.idealPriceRange.max}元），可能超出目标患者的心理预期`
      );
    }
  }

  // 2. 患者易懂性评分 (0-100)
  let clarityScore = 50;
  const clarityFeedback: string[] = [];

  if (itemCount === 0) {
    clarityScore = 0;
    clarityFeedback.push("套餐中没有任何项目");
  } else if (itemCount <= 3) {
    clarityScore = 90;
    clarityFeedback.push("项目数量适中，患者容易理解");
  } else if (itemCount <= 5) {
    clarityScore = 70;
    clarityFeedback.push("项目略多，但还在可接受范围");
  } else {
    clarityScore = 45;
    clarityFeedback.push("项目太多太杂，患者难以快速感知价值");
  }

  if (config.originalPrice <= config.activityPrice) {
    clarityScore = Math.max(0, clarityScore - 30);
    clarityFeedback.push("原价需要大于活动价，否则没有优惠感");
  } else if (discount < 0.2) {
    clarityScore = Math.max(0, clarityScore - 10);
    clarityFeedback.push("折扣力度不足（低于8折），吸引力不够");
  } else if (discount < 0.5) {
    clarityFeedback.push("折扣力度适中，有一定吸引力");
  } else if (discount < 0.7) {
    clarityScore = Math.min(100, clarityScore + 10);
    clarityFeedback.push("4-6折的优惠力度最能吸引患者关注");
  } else {
    clarityScore = Math.max(0, clarityScore - 5);
    clarityFeedback.push("折扣超过7折可能让患者怀疑质量");
  }

  if (config.gifts.length >= 1 && config.gifts.length <= 3) {
    clarityScore = Math.min(100, clarityScore + 5);
    clarityFeedback.push("赠品数量恰当，增加了价值感");
  } else if (config.gifts.length > 3) {
    clarityFeedback.push("赠品过多反而稀释了主套餐的价值");
  }

  // 3. 医生可执行性评分 (0-100)
  let executabilityScore = 60;
  const executabilityFeedback: string[] = [];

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
  } else {
    executabilityScore = 40;
    executabilityFeedback.push("时长超过90分钟，严重影响门诊接待量");
  }

  if (config.followUpCount === 0) {
    executabilityScore = Math.max(0, executabilityScore - 10);
    executabilityFeedback.push("没有复诊设计，浪费了二次销售机会");
  } else if (config.followUpCount <= 2) {
    executabilityScore = Math.min(100, executabilityScore + 10);
    executabilityFeedback.push("复诊次数合理，给了医生跟进转化的空间");
  } else if (config.followUpCount <= 4) {
    executabilityFeedback.push("复诊次数较多，需注意避免让患者反感");
  } else {
    executabilityScore = Math.max(0, executabilityScore - 20);
    executabilityFeedback.push("复诊次数过多，患者依从性会显著降低");
  }

  // 4. 承诺清晰度评分 (0-100)
  let commitmentScore = 70;
  const commitmentFeedback: string[] = [];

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
    }
  }

  if (config.originalPrice < totalSuggested) {
    commitmentScore = Math.max(0, commitmentScore - 15);
    commitmentFeedback.push("「原价」低于项目建议售价之和，有虚假标价风险");
  } else if (config.originalPrice > totalSuggested * 1.5) {
    commitmentScore = Math.max(0, commitmentScore - 10);
    commitmentFeedback.push("「原价」虚高过多，可能被认定为价格欺诈");
  } else {
    commitmentFeedback.push("原价设置合理，符合真实定价逻辑");
  }

  const total = Math.round(
    (profitScore + clarityScore + executabilityScore + commitmentScore) / 4
  );

  return {
    profit: Math.round(profitScore),
    clarity: Math.round(clarityScore),
    executability: Math.round(executabilityScore),
    commitment: Math.round(commitmentScore),
    total,
    feedback: {
      profit: profitFeedback.join(""),
      clarity: clarityFeedback.join(""),
      executability: executabilityFeedback.join(""),
      commitment: commitmentFeedback.join(""),
    },
  };
}
