import { useState } from "react";
import {
  Target,
  TrendingUp,
  Eye,
  Stethoscope,
  ShieldCheck,
  Award,
  BarChart3,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Clock,
  Star,
  Calendar,
  TrendingDown,
  Minus,
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useGameStore } from "@/store/gameStore";
import type { TrainingGoal, ScoreDimension, ScoreResult, PlayerAttempt } from "@/types";
import { TRAINING_GOAL_LABELS } from "@/types";
import { getLevelById } from "@/data/levels";

interface Props {
  levelId?: string;
  compact?: boolean;
  showLevelFilter?: boolean;
}

const GOAL_META: Record<
  Exclude<TrainingGoal, "none">,
  { icon: React.ReactNode; color: string; bg: string; border: string; text: string; lightText: string }
> = {
  profit: {
    icon: <TrendingUp className="w-4 h-4" />,
    color: "bg-mint-500",
    bg: "bg-mint-50",
    border: "border-mint-200",
    text: "text-mint-700",
    lightText: "text-mint-500",
  },
  clarity: {
    icon: <Eye className="w-4 h-4" />,
    color: "bg-dental-500",
    bg: "bg-dental-50",
    border: "border-dental-200",
    text: "text-dental-700",
    lightText: "text-dental-500",
  },
  executability: {
    icon: <Stethoscope className="w-4 h-4" />,
    color: "bg-amber-500",
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    lightText: "text-amber-500",
  },
  commitment: {
    icon: <ShieldCheck className="w-4 h-4" />,
    color: "bg-violet-500",
    bg: "bg-violet-50",
    border: "border-violet-200",
    text: "text-violet-700",
    lightText: "text-violet-500",
  },
};

export default function TrainingRecordPanel({ levelId, compact, showLevelFilter }: Props) {
  const [expandedGoal, setExpandedGoal] = useState<Exclude<TrainingGoal, "none"> | null>(null);
  const [selectedLevelId, setSelectedLevelId] = useState<string | "all">(levelId || "all");

  const attempts = useGameStore((s) =>
    selectedLevelId === "all"
      ? s.attempts
      : s.attempts.filter((a) => a.levelId === selectedLevelId)
  );
  const goalBestRecords = useGameStore((s) => s.goalBestRecords);

  const goals: Exclude<TrainingGoal, "none">[] = [
    "profit",
    "clarity",
    "executability",
    "commitment",
  ];

  const goalStats = goals.map((goal) => {
    const meta = GOAL_META[goal];
    const goalAttempts = attempts.filter(
      (a) => a.trainingGoal === goal
    );
    const dimKey = goal as ScoreDimension;

    const practiceCount = goalAttempts.length;
    const goalBestRecord = goalBestRecords.find(
      (r) =>
        (selectedLevelId === "all" || r.levelId === selectedLevelId) && r.goal === goal
    );

    const goalDimScores = goalAttempts.map((a) => a.score[dimKey]);
    const bestScore =
      goalBestRecord?.bestScore ?? (goalDimScores.length > 0 ? Math.max(...goalDimScores) : 0);
    const latestScore = goalAttempts.length > 0 ? goalAttempts[0].score[dimKey] : 0;

    const weakPoints = goalAttempts.map((a) => a.score.topPriority);
    const weakCount: Record<string, number> = {};
    weakPoints.forEach((w) => {
      weakCount[w] = (weakCount[w] || 0) + 1;
    });
    const topWeakness = Object.entries(weakCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([dim, count]) => ({ dim, count }));

    const chartData = [...goalAttempts]
      .reverse()
      .map((a, idx) => ({
        name: `第${idx + 1}次`,
        score: a.score[dimKey],
        total: a.score.total,
      }));

    return {
      goal,
      meta,
      practiceCount,
      bestScore,
      latestScore,
      topWeakness,
      chartData,
      goalAttempts,
    };
  });

  const allGoalAttempts = attempts.filter(
    (a) => a.trainingGoal && a.trainingGoal !== "none"
  );
  const goalCounts: Record<string, number> = {};
  allGoalAttempts.forEach((a) => {
    if (a.trainingGoal) {
      goalCounts[a.trainingGoal] = (goalCounts[a.trainingGoal] || 0) + 1;
    }
  });
  const mostPracticedGoal = Object.entries(goalCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] as Exclude<TrainingGoal, "none"> | undefined;

  const levelOptions = [
    { id: "all", label: "全部关卡" },
    ...Array.from(new Set(attempts.map((a) => a.levelId))).map((lid) => {
      const lv = getLevelById(lid);
      return { id: lid, label: lv?.title || lid };
    }),
  ];

  const toggleExpand = (goal: Exclude<TrainingGoal, "none">) => {
    setExpandedGoal(expandedGoal === goal ? null : goal);
  };

  return (
    <div className="bg-white rounded-2xl card-shadow overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex items-center gap-2 flex-wrap">
        <BarChart3 className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800">训练记录</h3>
        <span className="text-xs text-slate-400 ml-auto">
          按目标维度统计
        </span>
        {showLevelFilter && levelOptions.length > 1 && (
          <select
            value={selectedLevelId}
            onChange={(e) => setSelectedLevelId(e.target.value)}
            className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 focus:outline-none focus:border-violet-300"
          >
            {levelOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {mostPracticedGoal && (
        <div className="px-5 py-3 bg-violet-50/50 border-b border-violet-100 flex items-center gap-2">
          <Target className="w-4 h-4 text-violet-500" />
          <span className="text-xs text-violet-700">
            最近常练：
            <span className="font-bold">
              {TRAINING_GOAL_LABELS[mostPracticedGoal].replace("重点练", "")}
            </span>
            （{goalCounts[mostPracticedGoal]}次）
          </span>
        </div>
      )}

      <div className={`p-4 ${compact ? "" : "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3"}`}>
        {compact ? (
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {goalStats.map((stat) => (
              <CompactGoalCard key={stat.goal} {...stat} />
            ))}
          </div>
        ) : (
          goalStats.map((stat) => (
            <div key={stat.goal} className="space-y-3">
              <GoalCard
                {...stat}
                expanded={expandedGoal === stat.goal}
                onToggle={() => toggleExpand(stat.goal)}
              />
              {expandedGoal === stat.goal && (
                <GoalDetailPanel stat={stat} />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function GoalCard({
  goal,
  meta,
  practiceCount,
  bestScore,
  latestScore,
  expanded,
  onToggle,
}: {
  goal: Exclude<TrainingGoal, "none">;
  meta: (typeof GOAL_META)[Exclude<TrainingGoal, "none">];
  practiceCount: number;
  bestScore: number;
  latestScore: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const hasPractice = practiceCount > 0;
  const trend =
    bestScore > 0 && latestScore > 0
      ? latestScore - bestScore > 5
        ? "up"
        : latestScore - bestScore < -5
        ? "down"
        : "flat"
      : "flat";

  return (
    <button
      onClick={onToggle}
      className={`w-full text-left p-4 rounded-xl border ${meta.border} ${meta.bg} space-y-3 transition-all hover:shadow-md ${
        expanded ? "shadow-md" : ""
      }`}
    >
      <div className="flex items-center gap-2">
        <div
          className={`w-8 h-8 rounded-lg ${meta.color} text-white flex items-center justify-center`}
        >
          {meta.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-xs font-bold ${meta.text} truncate`}>
            {TRAINING_GOAL_LABELS[goal].replace("重点练", "")}
          </p>
          <p className="text-[10px] text-slate-500">
            练习 {practiceCount} 次
          </p>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="p-2 rounded-lg bg-white/60">
          <p className="text-[10px] text-slate-500">最佳分数</p>
          <div className="flex items-center gap-1">
            <Award className="w-3 h-3 text-amber-500" />
            <span className="font-display text-lg font-bold text-slate-800">
              {hasPractice ? bestScore : "--"}
            </span>
          </div>
        </div>
        <div className="p-2 rounded-lg bg-white/60">
          <p className="text-[10px] text-slate-500">最近一次</p>
          <div className="flex items-center gap-1">
            {trend === "up" ? (
              <TrendingUp className="w-3 h-3 text-mint-500" />
            ) : trend === "down" ? (
              <TrendingDown className="w-3 h-3 text-rose-500" />
            ) : (
              <Minus className="w-3 h-3 text-slate-400" />
            )}
            <span
              className={`font-display text-lg font-bold ${
                !hasPractice
                  ? "text-slate-300"
                  : latestScore >= bestScore
                  ? "text-mint-600"
                  : "text-slate-800"
              }`}
            >
              {hasPractice ? latestScore : "--"}
            </span>
          </div>
        </div>
      </div>

      {hasPractice && (
        <div className="h-1.5 bg-white/60 rounded-full overflow-hidden">
          <div
            className={`h-full ${meta.color} rounded-full transition-all duration-500`}
            style={{ width: `${bestScore}%` }}
          />
        </div>
      )}
    </button>
  );
}

interface GoalStat {
  goal: Exclude<TrainingGoal, "none">;
  meta: typeof GOAL_META[Exclude<TrainingGoal, "none">];
  practiceCount: number;
  bestScore: number;
  latestScore: number;
  topWeakness: { dim: string; count: number }[];
  chartData: { name: string; score: number; total: number }[];
  goalAttempts: PlayerAttempt[];
}

function GoalDetailPanel({ stat }: { stat: GoalStat }) {
  const { goal, meta, practiceCount, topWeakness, chartData, goalAttempts } = stat;
  const dimKey = goal as ScoreDimension;

  if (practiceCount === 0) {
    return (
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center">
        <p className="text-xs text-slate-400 mb-1">还没有专门练过这个目标</p>
        <p className="text-[10px] text-slate-400">
          在练习页选择训练目标后提交，这里会记录你的进步轨迹
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-fade-in">
      <div className="p-3 rounded-xl bg-white border border-slate-100">
        <p className="text-[10px] font-bold text-slate-500 mb-2 flex items-center gap-1">
          <TrendingUp className="w-3 h-3" />
          分数趋势
        </p>
        <div className="h-24">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis
              dataKey="name"
              tick={{ fontSize: 9, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
            />
              <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 9, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
              width={30}
            />
              <Tooltip
              contentStyle={{
                fontSize: "11px",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
              }}
              formatter={(value) => [`${value}分`, dimKey]}
            />
              <Line
                type="monotone"
                dataKey="score"
                stroke={
                  goal === "profit"
                    ? "#10b981"
                    : goal === "clarity"
                    ? "#3b82f6"
                    : goal === "executability"
                    ? "#f59e0b"
                    : "#8b5cf6"
                }
                strokeWidth={2}
                dot={{ r: 3, fill: "white", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {topWeakness.length > 0 && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
          <p className="text-[10px] font-bold text-amber-700 mb-2 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            常犯短板
          </p>
          <div className="space-y-1.5">
            {topWeakness.map((w) => (
              <div
                key={w.dim}
                className="flex items-center justify-between text-xs"
              >
                <span className="text-amber-800">
                  {
                    {
                      profit: "利润合理性",
                      clarity: "患者易懂性",
                      executability: "医生可执行性",
                      commitment: "承诺清晰度",
                    }[w.dim] || w.dim
                  }
                </span>
                <span className="text-amber-600 font-medium">
                  出现{w.count}次
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-3 rounded-xl bg-white border border-slate-100">
        <p className="text-[10px] font-bold text-slate-500 mb-2 flex items-center gap-1">
          <Clock className="w-3 h-3" />
          最近提交
        </p>
        <div className="space-y-1.5 max-h-32 overflow-y-auto">
          {goalAttempts.slice(0, 3).map((attempt, idx) => {
            const level = getLevelById(attempt.levelId);
            return (
              <div
                key={attempt.id}
                className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50 last:border-0"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400 w-8">
                    {new Date(attempt.createdAt).toLocaleDateString("zh-CN", {
                      month: "numeric",
                      day: "numeric",
                    })}
                  </span>
                  <span className="text-slate-600 truncate max-w-[100px]">
                    {level?.title || attempt.levelId}
                  </span>
                  {attempt.favorited && (
                    <Star className="w-3 h-3 text-amber-400 fill-current" />
                  )}
                </div>
                <span className={`font-bold ${meta.lightText}`}>
                  {attempt.score[dimKey]}分
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CompactGoalCard({
  goal,
  meta,
  practiceCount,
  bestScore,
  latestScore,
}: {
  goal: Exclude<TrainingGoal, "none">;
  meta: (typeof GOAL_META)[Exclude<TrainingGoal, "none">];
  practiceCount: number;
  bestScore: number;
  latestScore: number;
}) {
  return (
    <div
      className={`flex-shrink-0 px-3 py-2 rounded-xl border ${meta.border} ${meta.bg} min-w-[140px]`}
    >
      <div className="flex items-center gap-1.5 mb-1.5">
        <div
          className={`w-5 h-5 rounded ${meta.color} text-white flex items-center justify-center`}
        >
          {meta.icon}
        </div>
        <span className={`text-[10px] font-bold ${meta.text} truncate`}>
          {TRAINING_GOAL_LABELS[goal].replace("重点练", "")}
        </span>
      </div>
      <div className="flex items-center gap-3 text-[10px]">
        <span className="text-slate-500">
          练{practiceCount}次
        </span>
        <span className="text-amber-600 font-bold">
          最佳{bestScore || "--"}
        </span>
        <span className="text-slate-600 font-bold">
          最近{latestScore || "--"}
        </span>
      </div>
    </div>
  );
}
