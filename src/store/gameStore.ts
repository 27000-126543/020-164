import { create } from "zustand";
import type { Level, PackageConfig, PlayerAttempt, ScoreResult } from "@/types";
import { levels } from "@/data/levels";

interface GameState {
  currentLevelId: string | null;
  packageConfig: PackageConfig;
  lastScore: ScoreResult | null;
  attempts: PlayerAttempt[];
  completedLevels: string[];

  setCurrentLevel: (levelId: string | null) => void;
  resetPackage: (level?: Level) => void;
  addItem: (itemId: string) => void;
  removeItem: (itemId: string) => void;
  setItemQuantity: (itemId: string, quantity: number) => void;
  setOriginalPrice: (price: number) => void;
  setActivityPrice: (price: number) => void;
  toggleGift: (gift: string) => void;
  setFollowUpCount: (count: number) => void;
  setLastScore: (score: ScoreResult | null) => void;
  saveAttempt: (attempt: PlayerAttempt) => void;
  markLevelCompleted: (levelId: string) => void;
}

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

export const useGameStore = create<GameState>((set, get) => ({
  currentLevelId: null,
  packageConfig: { ...defaultPackage },
  lastScore: null,
  attempts: loadFromStorage<PlayerAttempt[]>("dental-game-attempts", []),
  completedLevels: loadFromStorage<string[]>("dental-game-completed", []),

  setCurrentLevel: (levelId) => {
    const level = levels.find((l) => l.id === levelId);
    set({
      currentLevelId: levelId,
      packageConfig: { ...defaultPackage },
      lastScore: null,
    });
    if (level) {
      get().resetPackage(level);
    }
  },

  resetPackage: (level) => {
    if (level) {
      const midPrice = Math.round(
        (level.idealPriceRange.min + level.idealPriceRange.max) / 2
      );
      set({
        packageConfig: {
          items: [],
          originalPrice: Math.round(midPrice * 2.5),
          activityPrice: midPrice,
          gifts: [],
          followUpCount: 1,
        },
        lastScore: null,
      });
    } else {
      set({ packageConfig: { ...defaultPackage }, lastScore: null });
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
  },

  setOriginalPrice: (price) => {
    set({
      packageConfig: { ...get().packageConfig, originalPrice: Math.max(0, price) },
      lastScore: null,
    });
  },

  setActivityPrice: (price) => {
    set({
      packageConfig: { ...get().packageConfig, activityPrice: Math.max(0, price) },
      lastScore: null,
    });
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
  },

  setFollowUpCount: (count) => {
    set({
      packageConfig: {
        ...get().packageConfig,
        followUpCount: Math.max(0, Math.min(10, count)),
      },
      lastScore: null,
    });
  },

  setLastScore: (score) => set({ lastScore: score }),

  saveAttempt: (attempt) => {
    const attempts = [attempt, ...get().attempts].slice(0, 50);
    localStorage.setItem("dental-game-attempts", JSON.stringify(attempts));
    set({ attempts });
  },

  markLevelCompleted: (levelId) => {
    const completed = Array.from(new Set([...get().completedLevels, levelId]));
    localStorage.setItem("dental-game-completed", JSON.stringify(completed));
    set({ completedLevels: completed });
  },
}));
