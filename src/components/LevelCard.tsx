import { Sparkles, Star, Target, Clock, Users, DollarSign } from "lucide-react";
import type { Level } from "@/types";
import { useGameStore } from "@/store/gameStore";

const scenarioLabels: Record<string, string> = {
  community: "社区门诊",
  business: "商圈门诊",
  pediatric: "儿童齿科",
  "high-end": "高端门诊",
};

const scenarioColors: Record<string, string> = {
  community: "bg-amber-100 text-amber-700",
  business: "bg-dental-100 text-dental-700",
  pediatric: "bg-pink-100 text-pink-700",
  "high-end": "bg-violet-100 text-violet-700",
};

const scenarioGradients: Record<string, string> = {
  community: "from-amber-400 to-orange-500",
  business: "from-dental-500 to-blue-600",
  pediatric: "from-pink-400 to-rose-500",
  "high-end": "from-violet-500 to-purple-600",
};

interface Props {
  level: Level;
  onClick: () => void;
}

export default function LevelCard({ level, onClick }: Props) {
  const completedLevels = useGameStore((s) => s.completedLevels);
  const attempts = useGameStore((s) => s.attempts);
  const myBestScore = attempts
    .filter((a) => a.levelId === level.id)
    .reduce((max, a) => Math.max(max, a.score.total), 0);
  const isCompleted = completedLevels.includes(level.id);

  return (
    <button
      onClick={onClick}
      className="group relative text-left bg-white rounded-2xl card-shadow hover:card-shadow-hover transition-all duration-300 overflow-hidden hover:-translate-y-1 animate-slide-up"
    >
      <div
        className={`h-32 bg-gradient-to-br ${scenarioGradients[level.scenario]} p-5 relative overflow-hidden`}
      >
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute right-4 bottom-4 text-6xl opacity-30 transform group-hover:scale-110 transition-transform">
          {level.scenario === "community" && "🏘️"}
          {level.scenario === "business" && "🏙️"}
          {level.scenario === "pediatric" && "🧒"}
          {level.scenario === "high-end" && "💎"}
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-medium bg-white/20 text-white backdrop-blur`}
            >
              {scenarioLabels[level.scenario]}
            </span>
            {isCompleted && (
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-mint-500/90 text-white flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                已通关
              </span>
            )}
          </div>
          <h3 className="font-display text-xl text-white font-bold leading-tight">
            {level.title}
          </h3>
        </div>
      </div>

      <div className="p-5">
        <p className="text-sm text-slate-600 line-clamp-2 mb-4 min-h-[40px]">
          {level.description}
        </p>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < level.difficulty
                    ? "text-amber-400 fill-amber-400"
                    : "text-slate-200"
                }`}
              />
            ))}
          </div>
          {myBestScore > 0 && (
            <div className="flex items-center gap-1 text-sm text-dental-600 font-medium">
              <Target className="w-4 h-4" />
              最高分 {myBestScore}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 text-xs">
          <InfoChip
            icon={<DollarSign className="w-3.5 h-3.5" />}
            label={`¥${level.idealPriceRange.min}-${level.idealPriceRange.max}`}
          />
          <InfoChip
            icon={<Users className="w-3.5 h-3.5" />}
            label={level.targetPatient.ageRange}
          />
          <InfoChip
            icon={<Clock className="w-3.5 h-3.5" />}
            label={`${level.storeContext.doctorSchedule.totalDoctors}位医生`}
          />
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="text-sm font-medium text-dental-600 group-hover:text-dental-700 flex items-center gap-1">
            开始挑战
            <span className="transform group-hover:translate-x-1 transition-transform">
              →
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

function InfoChip({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 text-slate-600">
      {icon}
      {label}
    </div>
  );
}
