import { create } from "zustand";
import type { Level, PackageConfig, PlayerAttempt, ScoreResult, LevelDraft, TrainingGoal } from "@/types";
import { levels } from "@/data/levels";

const defaultPackage: PackageConfig = {
  items: [],
  originalPrice: 0,
  activityPrice: 0,
  gifts: [],
  followUpCount: 0,
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function deepClonePackage(pkg: PackageConfig): PackageConfig {
  return {
    items: pkg.items.map((i) => ({ ...i })),
    originalPrice: pkg.originalPrice,
    activityPrice: pkg.activityPrice,
    gifts: [...pkg.gifts],
    followUpCount: pkg.followUpCount,
  };
}

function getDefaultPackageForLevel(level: Level): PackageConfig {
  const midPrice = Math.round(
    (level.idealPriceRange.min + level.idealPriceRange.max) / 2
  );
  return {
    items: [],
    originalPrice: Math.round(midPrice * 2.5),
    activityPrice: midPrice,
    gifts: [],
    followUpCount: 1,
  };
}

export type GoalBestRecord = {
  levelId: string;
  goal: TrainingGoal;
  bestScore: number;
  bestAttemptId?: string;
  updatedAt: number;
};

interface GameState {
  currentLevelId: string | null;
  packageConfig: PackageConfig;
  lastScore: ScoreResult | null;
  attempts: PlayerAttempt[];
  completedLevels: string[];
  drafts: Record<string, LevelDraft>;
  trainingGoal: TrainingGoal;
  goalBestRecords: GoalBestRecord[];

  setCurrentLevel: (levelId: string) => void;
  resetPackage: (level?: Level) => void;
  loadPackage: (config: PackageConfig) => void;
  addItem: (itemId: string) => void;
  removeItem: (itemId: string) => void;
  setItemQuantity: (itemId: string, quantity: number) => void;
  setOriginalPrice: (price: number) => void;
  setActivityPrice: (price: number) => void;
  toggleGift: (gift: string) => void;
  setFollowUpCount: (count: number) => void;
  setLastScore: (score: ScoreResult | null) => void;
  setTrainingGoal: (goal: TrainingGoal) => void;
  saveAttempt: (attempt: PlayerAttempt) => void;
  toggleFavorite: (attemptId: string) => void;
  updateAttemptNote: (attemptId: string, note: string) => void;
  markLevelCompleted: (levelId: string) => void;
  saveDraft: (levelId: string) => void;
  loadDraft: (levelId: string) => void;
  loadAttemptAsDraft: (attempt: PlayerAttempt) => void;
  deleteDraft: (levelId: string) => void;
  getAttemptsForLevel: (levelId: string) => PlayerAttempt[];
  getFavoriteAttemptsForLevel: (levelId: string) => PlayerAttempt[];
  getGoalBest: (levelId: string, goal: TrainingGoal) => GoalBestRecord | undefined;
}

export const useGameStore = create<GameState>((set, get) => ({
  currentLevelId: null,
  packageConfig: { ...defaultPackage },
  lastScore: null,
  attempts: loadFromStorage<PlayerAttempt[]>("dental-game-attempts", []),
  completedLevels: loadFromStorage<string[]>("dental-game-completed", []),
  drafts: loadFromStorage<Record<string, LevelDraft>>("dental-game-drafts", {}),
  trainingGoal: loadFromStorage<TrainingGoal>("dental-training-goal", "none"),
  goalBestRecords: loadFromStorage<GoalBestRecord[]>("dental-goal-best", []),

  setCurrentLevel: (levelId) => {
    const level = levels.find((l) => l.id === levelId);
    if (!level) return;

    const drafts = get().drafts;
    const savedDraft = drafts[levelId];
    let pkg: PackageConfig;

    if (savedDraft) {
      pkg = deepClonePackage(savedDraft.packageConfig);
    } else {
      pkg = getDefaultPackageForLevel(level);
    }

    set({
      currentLevelId: levelId,
      packageConfig: pkg,
      lastScore: null,
    });
  },

  resetPackage: (level) => {
    if (level) {
      set({
        packageConfig: getDefaultPackageForLevel(level),
        lastScore: null,
      });
    } else {
      set({ packageConfig: { ...defaultPackage }, lastScore: null });
    }
    if (get().currentLevelId) {
      get().saveDraft(get().currentLevelId!);
    }
  },

  loadPackage: (config) => {
    set({
      packageConfig: deepClonePackage(config),
      lastScore: null,
    });
    if (get().currentLevelId) {
      get().saveDraft(get().currentLevelId!);
    }
  },

  addItem: (itemId) => {
    const current = get().packageConfig;
    const existing = current.items.find((i) => i.itemId === itemId);
    let newItems;
    if (existing) {
      newItems = current.items.map((i) =>
        i.itemId === itemId ? { ...i, quantity: i.quantity + 1 } : i
      );
    } else {
      newItems = [...current.items, { itemId, quantity: 1 }];
    }
    set({ packageConfig: { ...current, items: newItems }, lastScore: null });

    if (get().currentLevelId) {
      get().saveDraft(get().currentLevelId!);
    }
  },

  removeItem: (itemId) => {
    const current = get().packageConfig;
    set({
      packageConfig: {
        ...current,
        items: current.items.filter((i) => i.itemId !== itemId),
      },
      lastScore: null,
    });
    if (get().currentLevelId) {
      get().saveDraft(get().currentLevelId!);
    }
  },

  setItemQuantity: (itemId, quantity) => {
    const current = get().packageConfig;
    if (quantity <= 0) {
      get().removeItem(itemId);
      return;
    }
    set({
      packageConfig: {
        ...current,
        items: current.items.map((i) =>
          i.itemId === itemId ? { ...i, quantity } : i
        ),
      },
      lastScore: null,
    });
    if (get().currentLevelId) {
      get().saveDraft(get().currentLevelId!);
    }
  },

  setOriginalPrice: (price) => {
    set({
      packageConfig: { ...get().packageConfig, originalPrice: Math.max(0, price) },
      lastScore: null,
    });
    if (get().currentLevelId) {
      get().saveDraft(get().currentLevelId!);
    }
  },

  setActivityPrice: (price) => {
    set({
      packageConfig: { ...get().packageConfig, activityPrice: Math.max(0, price) },
      lastScore: null,
    });
    if (get().currentLevelId) {
      get().saveDraft(get().currentLevelId!);
    }
  },

  toggleGift: (gift) => {
    const current = get().packageConfig;
    const hasGift = current.gifts.includes(gift);
    set({
      packageConfig: {
        ...current,
        gifts: hasGift
          ? current.gifts.filter((g) => g !== gift)
          : [...current.gifts, gift],
      },
      lastScore: null,
    });
    if (get().currentLevelId) {
      get().saveDraft(get().currentLevelId!);
    }
  },

  setFollowUpCount: (count) => {
    set({
      packageConfig: {
        ...get().packageConfig,
        followUpCount: Math.max(0, Math.min(10, count)),
      },
      lastScore: null,
    });
    if (get().currentLevelId) {
      get().saveDraft(get().currentLevelId!);
    }
  },

  setLastScore: (score) => set({ lastScore: score }),

  setTrainingGoal: (goal) => {
    set({ trainingGoal: goal });
    saveToStorage("dental-training-goal", goal);
  },

  saveAttempt: (attempt) => {
    const attempts = [attempt, ...get().attempts].slice(0, 100);
    saveToStorage("dental-game-attempts", attempts);

    if (attempt.trainingGoal && attempt.trainingGoal !== "none") {
      const records = [...get().goalBestRecords];
      const idx = records.findIndex(
        (r) => r.levelId === attempt.levelId && r.goal === attempt.trainingGoal
      );
      if (idx >= 0) {
        if (attempt.score.total > records[idx].bestScore) {
          records[idx] = {
            ...records[idx],
            bestScore: attempt.score.total,
            bestAttemptId: attempt.id,
            updatedAt: Date.now(),
          };
        }
      } else {
        records.push({
          levelId: attempt.levelId,
          goal: attempt.trainingGoal,
          bestScore: attempt.score.total,
          bestAttemptId: attempt.id,
          updatedAt: Date.now(),
        });
      }
      saveToStorage("dental-goal-best", records);
      set({ attempts, goalBestRecords: records });
    } else {
      set({ attempts });
    }
  },

  toggleFavorite: (attemptId) => {
    const attempts = get().attempts.map((a) =>
      a.id === attemptId ? { ...a, favorited: !a.favorited } : a
    );
    saveToStorage("dental-game-attempts", attempts);
    set({ attempts });
  },

  updateAttemptNote: (attemptId, note) => {
    const attempts = get().attempts.map((a) =>
      a.id === attemptId ? { ...a, note } : a
    );
    saveToStorage("dental-game-attempts", attempts);
    set({ attempts });
  },

  markLevelCompleted: (levelId) => {
    const completed = Array.from(new Set([...get().completedLevels, levelId]));
    saveToStorage("dental-game-completed", completed);
    set({ completedLevels: completed });
  },

  saveDraft: (levelId) => {
    const current = get().packageConfig;
    const draft: LevelDraft = {
      levelId,
      packageConfig: deepClonePackage(current),
      savedAt: Date.now(),
    };
    const drafts = { ...get().drafts, [levelId]: draft };
    saveToStorage("dental-game-drafts", drafts);
    set({ drafts });
  },

  loadDraft: (levelId) => {
    const draft = get().drafts[levelId];
    if (draft) {
      set({
        packageConfig: deepClonePackage(draft.packageConfig),
        lastScore: null,
      });
    }
  },

  loadAttemptAsDraft: (attempt) => {
    set({
      packageConfig: deepClonePackage(attempt.packageConfig),
      lastScore: null,
    });
    if (get().currentLevelId) {
      get().saveDraft(get().currentLevelId!);
    }
  },

  deleteDraft: (levelId) => {
    const drafts = { ...get().drafts };
    delete drafts[levelId];
    saveToStorage("dental-game-drafts", drafts);
    set({ drafts });
  },

  getAttemptsForLevel: (levelId) => {
    return get().attempts.filter((a) => a.levelId === levelId);
  },

  getFavoriteAttemptsForLevel: (levelId) => {
    return get().attempts.filter((a) => a.levelId === levelId && a.favorited);
  },

  getGoalBest: (levelId, goal) => {
    return get().goalBestRecords.find(
      (r) => r.levelId === levelId && r.goal === goal
    );
  },
}));
