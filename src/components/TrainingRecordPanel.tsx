import {
  Target,
  TrendingUp,
  Eye,
  Stethoscope,
  ShieldCheck,
  Award,
  BarChart3,
} from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import type { TrainingGoal, ScoreDimension } from "@/types";
import { TRAINING_GOAL_LABELS } from "@/types";

interface Props {
  levelId?: string;
  compact?: boolean;
}

const GOAL_META: Record<
  Exclude<TrainingGoal, "none">,
  { icon: React.ReactNode; color: string; bg: string; border: string; text: string }
> = {
  profit: {
    icon: <TrendingUp className="w-4 h-4" />,
    color: "bg-mint-500",
    bg: "bg-mint-50",
    border: "border-mint-200",
    text: "text-mint-700",
  },
  clarity: {
    icon: <Eye className="w-4 h-4" />,
    color: "bg-dental-500",
    bg: "bg-dental-50",
    border: "border-dental-200",
    text: "text-dental-700",
  },
  executability: {
    icon: <Stethoscope className="w-4 h-4" />,
    color: "bg-amber-500",
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
  },
  commitment: {
    icon: <ShieldCheck className="w-4 h-4" />,
    color: "bg-violet-500",
    bg: "bg-violet-50",
    border: "border-violet-200",
    text: "text-violet-700",
  },
};

export default function TrainingRecordPanel({ levelId, compact }: Props) {
  const attempts = useGameStore((s) =>
    levelId
      ? s.attempts.filter((a) => a.levelId === levelId)
      : s.attempts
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
    const allDimScores = attempts.map((a) => a.score[dimKey]);

    const practiceCount = goalAttempts.length || attempts.length;
    const goalBestRecord = goalBestRecords.find(
      (r) => (!levelId || r.levelId === levelId) && r.goal === goal
    );
    const bestScore = goalBestRecord?.bestScore ?? Math.max(0, ...allDimScores);
    const latestScore =
      goalAttempts.length > 0
        ? goalAttempts[0].score[dimKey]
        : attempts.length > 0
        ? attempts[0].score[dimKey]
        : 0;
    const totalGoalAttempts = goalAttempts.length || attempts.length;

    return {
      goal,
      meta,
      practiceCount: totalGoalAttempts,
      bestScore,
      latestScore,
    };
  });

  return (
    <div className="bg-white rounded-2xl card-shadow overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800">训练记录</h3>
        <span className="text-xs text-slate-400 ml-auto">
          按目标维度统计
        </span>
      </div>
      <div className={`p-4 ${compact ? "" : "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3"}`}>
        {compact ? (
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {goalStats.map((stat) => (
              <CompactGoalCard key={stat.goal} {...stat} />
            ))}
          </div>
        ) : (
          goalStats.map((stat) => <GoalCard key={stat.goal} {...stat} />)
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
}: {
  goal: Exclude<TrainingGoal, "none">;
  meta: (typeof GOAL_META)[Exclude<TrainingGoal, "none">];
  practiceCount: number;
  bestScore: number;
  latestScore: number;
}) {
  return (
    <div
      className={`p-4 rounded-xl border ${meta.border} ${meta.bg} space-y-3`}
    >
      <div className="flex items-center gap-2">
        <div
          className={`w-8 h-8 rounded-lg ${meta.color} text-white flex items-center justify-center`}
        >
          {meta.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-xs font-bold ${meta.text} truncate`}>
            {TRAINING_GOAL_LABELS[goal]}
          </p>
          <p className="text-[10px] text-slate-500">
            练习 {practiceCount} 次
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="p-2 rounded-lg bg-white/60">
          <p className="text-[10px] text-slate-500">最佳分数</p>
          <div className="flex items-center gap-1">
            <Award className="w-3 h-3 text-amber-500" />
            <span className="font-display text-lg font-bold text-slate-800">
              {bestScore}
            </span>
          </div>
        </div>
        <div className="p-2 rounded-lg bg-white/60">
          <p className="text-[10px] text-slate-500">最近一次</p>
          <div className="flex items-center gap-1">
            <Target className="w-3 h-3 text-slate-400" />
            <span
              className={`font-display text-lg font-bold ${
                latestScore >= bestScore ? "text-mint-600" : "text-slate-800"
              }`}
            >
              {latestScore}
            </span>
          </div>
        </div>
      </div>

      {practiceCount > 0 && (
        <div className="h-1.5 bg-white/60 rounded-full overflow-hidden">
          <div
            className={`h-full ${meta.color} rounded-full transition-all duration-500`}
            style={{ width: `${bestScore}%` }}
          />
        </div>
      )}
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
          最佳{bestScore}
        </span>
        <span className="text-slate-600 font-bold">
          最近{latestScore}
        </span>
      </div>
    </div>
  );
}
