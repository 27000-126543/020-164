import type { PlayerAttempt } from "@/types";

const mockPlayerNames = [
  "张同学",
  "李医生",
  "王市场",
  "赵专员",
  "陈实习",
  "刘学员",
  "孙经理",
  "周助理",
  "吴培训生",
  "郑主任",
  "钱导师",
  "冯专员",
];

export function generateMockLeaderboard(levelId: string): PlayerAttempt[] {
  const seed = levelId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);

  const levelConfigs: Record<string, { minTotal: number; maxTotal: number; idealItems: string[] }> = {
    "level-1": {
      minTotal: 55,
      maxTotal: 92,
      idealItems: ["exam-basic", "cleaning-ultrasonic"],
    },
    "level-2": {
      minTotal: 58,
      maxTotal: 90,
      idealItems: ["ortho-consult", "exam-xray", "exam-ct"],
    },
    "level-3": {
      minTotal: 52,
      maxTotal: 91,
      idealItems: ["pedia-exam", "exam-xray", "pedia-fluoride", "pedia-sealant"],
    },
    "level-4": {
      minTotal: 50,
      maxTotal: 88,
      idealItems: ["implant-consult", "exam-ct", "cleaning-deep"],
    },
  };

  const config = levelConfigs[levelId] || levelConfigs["level-1"];

  const attempts: PlayerAttempt[] = [];

  for (let i = 0; i < 8; i++) {
    const rng = (seed * (i + 1) * 9301 + 49297) % 233280;
    const rand = rng / 233280;

    const itemCount = 2 + Math.floor(rand * 3);
    const items = config.idealItems.slice(0, itemCount).map((itemId) => ({
      itemId,
      quantity: itemId === "pedia-sealant" ? 4 : 1,
    }));

    const originalPriceRanges: Record<string, [number, number]> = {
      "level-1": [200, 400],
      "level-2": [800, 1500],
      "level-3": [600, 1200],
      "level-4": [1200, 2000],
    };
    const activityRanges: Record<string, [number, number]> = {
      "level-1": [60, 150],
      "level-2": [350, 650],
      "level-3": [250, 500],
      "level-4": [600, 1400],
    };

    const [origMin, origMax] = originalPriceRanges[levelId] || [200, 400];
    const [actMin, actMax] = activityRanges[levelId] || [60, 150];

    const originalPrice = Math.round(origMin + rand * (origMax - origMin));
    const activityPrice = Math.round(actMin + rand * (actMax - actMin));

    const baseScore = config.minTotal + rand * (config.maxTotal - config.minTotal);
    const variation = (rand - 0.5) * 15;
    const total = Math.min(100, Math.max(40, Math.round(baseScore + variation)));

    const distribute = (total: number, bias: number) => {
      const r1 = (rand * 0.3 + 0.7) * total + bias;
      const r2 = (rand * 0.2 + 0.8) * total - bias;
      const r3 = total;
      const r4 = total * 0.9 + bias * 0.5;
      const norm = (v: number) => Math.min(100, Math.max(40, Math.round(v)));
      return [norm(r1), norm(r2), norm(r3), norm(r4)];
    };

    const [profit, clarity, executability, commitment] = distribute(total, 5);

    const dims = [
      { key: "profit" as const, label: "利润合理性", value: profit },
      { key: "clarity" as const, label: "患者易懂性", value: clarity },
      { key: "executability" as const, label: "医生可执行性", value: executability },
      { key: "commitment" as const, label: "承诺清晰度", value: commitment },
    ];
    const lowest = dims.reduce((a, b) => (a.value < b.value ? a : b));

    attempts.push({
      id: `mock-${levelId}-${i}`,
      levelId,
      playerName: mockPlayerNames[(seed + i) % mockPlayerNames.length],
      packageConfig: {
        items,
        originalPrice,
        activityPrice,
        gifts:
          i % 3 === 0
            ? ["牙线棒1盒", "软毛牙刷1支"]
            : i % 3 === 1
            ? ["正畸牙刷套装"]
            : [],
        followUpCount: 1 + (i % 3),
      },
      score: {
        profit,
        clarity,
        executability,
        commitment,
        total,
        feedback: {
          profit: "",
          clarity: "",
          executability: "",
          commitment: "",
        },
        topPriority: lowest.key,
        topPriorityLabel: lowest.label,
        suggestions: [],
      },
      createdAt: Date.now() - i * 86400000,
    });
  }

  return attempts.sort((a, b) => b.score.total - a.score.total);
}
