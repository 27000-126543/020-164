export type ItemCategory =
  | "cleaning"
  | "filling"
  | "orthodontics"
  | "pediatric"
  | "implant"
  | "examination"
  | "whitening";

export interface Item {
  id: string;
  name: string;
  category: ItemCategory;
  cost: number;
  suggestedPrice: number;
  durationMin: number;
  description: string;
  consumables?: string[];
}

export type ScenarioType = "community" | "business" | "pediatric" | "high-end";

export interface Level {
  id: string;
  title: string;
  description: string;
  scenario: ScenarioType;
  difficulty: 1 | 2 | 3 | 4 | 5;
  storeContext: {
    storeType: string;
    location: string;
    season: string;
    monthlyCost: number;
    doctorSchedule: {
      totalDoctors: number;
      availableSlotsPerDay: number;
      peakHours: string[];
    };
    availableConsumables: string[];
    inventory: Record<string, number>;
  };
  targetPatient: {
    ageRange: string;
    incomeLevel: string;
    painPoints: string[];
    decisionMakingStyle: string;
  };
  availableItemIds: string[];
  availableGifts: string[];
  idealPriceRange: {
    min: number;
    max: number;
  };
  idealPackageHint: string[];
  passScore: number;
  reviewContent: ReviewContent;
}

export interface ReviewContent {
  goodCase: {
    title: string;
    package: string[];
    price: { original: number; activity: number };
    gifts: string[];
    followUps: number;
    explanation: string[];
  };
  badCase: {
    title: string;
    package: string[];
    price: { original: number; activity: number };
    gifts: string[];
    followUps: number;
    explanation: string[];
  };
  scripts: {
    opening: string;
    valueProposition: string;
    objectionHandling: string;
    closing: string;
  };
}

export interface PackageItem {
  itemId: string;
  quantity: number;
}

export interface PackageConfig {
  items: PackageItem[];
  originalPrice: number;
  activityPrice: number;
  gifts: string[];
  followUpCount: number;
}

export interface ScoreFeedback {
  profit: string;
  clarity: string;
  executability: string;
  commitment: string;
}

export type ScoreDimension = "profit" | "clarity" | "executability" | "commitment";

export type TrainingGoal = ScoreDimension | "none";

export const TRAINING_GOAL_LABELS: Record<TrainingGoal, string> = {
  none: "综合训练",
  profit: "重点练利润合理性",
  clarity: "重点练患者易懂性",
  executability: "重点练医生可执行性",
  commitment: "重点练承诺清晰度",
};

export const TRAINING_GOAL_HINTS: Record<Exclude<TrainingGoal, "none">, string> = {
  profit: "关注成本控制、定价区间、毛利率，确保套餐能给诊所赚钱",
  clarity: "关注项目精简、优惠力度、呈现方式，确保患者一眼看懂觉得值",
  executability: "关注诊疗时长、复诊设计、医生排班匹配，确保门诊能落地执行",
  commitment: "关注原价真实性、数量明确、信任赠品，避免消费纠纷",
};

export interface AdjustmentSuggestion {
  id: string;
  dimension: ScoreDimension;
  dimensionLabel: string;
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
  action: string;
  expectedGain: number;
}

export interface GoalCoaching {
  goal: Exclude<TrainingGoal, "none">;
  score: number;
  verdict: "excellent" | "good" | "needs_work" | "weak";
  verdictLabel: string;
  status: "maintain" | "tweak" | "redesign";
  statusLabel: string;
  summary: string;
  strengths: string[];
  rootCause: string;
  nextStep: string;
  practiceTip: string;
}

export interface ScoreResult {
  profit: number;
  clarity: number;
  executability: number;
  commitment: number;
  total: number;
  feedback: ScoreFeedback;
  topPriority: ScoreDimension;
  topPriorityLabel: string;
  suggestions: AdjustmentSuggestion[];
  goalCoaching?: GoalCoaching;
}

export interface PlayerAttempt {
  id: string;
  levelId: string;
  playerName: string;
  packageConfig: PackageConfig;
  score: ScoreResult;
  createdAt: number;
  favorited?: boolean;
  note?: string;
  trainingGoal?: TrainingGoal;
}

export interface LevelDraft {
  levelId: string;
  packageConfig: PackageConfig;
  savedAt: number;
}
