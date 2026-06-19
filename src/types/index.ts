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
}

export interface PlayerAttempt {
  id: string;
  levelId: string;
  playerName: string;
  packageConfig: PackageConfig;
  score: ScoreResult;
  createdAt: number;
}

export interface LevelDraft {
  levelId: string;
  packageConfig: PackageConfig;
  savedAt: number;
}
