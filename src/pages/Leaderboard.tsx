import { useParams, useNavigate } from "react-router-dom";
import { useMemo } from "react";
import {
  Trophy,
  Medal,
  Crown,
  ArrowLeftRight,
  User,
  Target,
  Package as PackageIcon,
  Gift,
  RefreshCw,
} from "lucide-react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { getLevelById } from "@/data/levels";
import { getItemById } from "@/data/items";
import { generateMockLeaderboard } from "@/data/mockLeaderboard";
import { useGameStore } from "@/store/gameStore";
import type { PlayerAttempt } from "@/types";

export default function Leaderboard() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const level = id ? getLevelById(id) : undefined;
  const myAttempts = useGameStore((s) => s.attempts);

  const leaderboard = useMemo(() => {
    if (!id) return [];
    const mine = myAttempts.filter((a) => a.levelId === id);
    const mocks = generateMockLeaderboard(id);
    return [...mine, ...mocks].sort((a, b) => b.score.total - a.score.total);
  }, [id, myAttempts]);

  if (!level) {
    return (
      <div className="container p-8 text-center">
        <p className="text-slate-500">关卡不存在</p>
      </div>
    );
  }

  const topThree = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 text-white">
        <div className="container px-6 py-8">
          <p className="text-white/80 text-sm mb-1">关卡排行榜</p>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            {level.title}
          </h1>
          <p className="text-white/90 max-w-2xl">
            看看其他学员的定价思路，对比同一关卡下不同方案的得分差异
          </p>
        </div>
      </div>

      <div className="container px-6 py-8">
        {/* Top 3 Podium */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[1, 0, 2].map((idx) => {
            const attempt = topThree[idx];
            if (!attempt) return null;
            const medals = [
              { icon: <Crown className="w-8 h-8" />, color: "from-amber-400 to-yellow-500", height: "h-40", label: "冠军" },
              { icon: <Medal className="w-7 h-7" />, color: "from-slate-300 to-slate-400", height: "h-32", label: "亚军" },
              { icon: <Trophy className="w-6 h-6" />, color: "from-amber-600 to-orange-600", height: "h-28", label: "季军" },
            ];
            const medal = medals[idx === 0 ? 1 : idx === 1 ? 0 : 2];
            return (
              <div
                key={attempt.id}
                className="flex flex-col items-center animate-slide-up"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div
                  className={`w-16 h-16 rounded-full bg-gradient-to-br ${medal.color} flex items-center justify-center text-white mb-3 shadow-lg`}
                >
                  {medal.icon}
                </div>
                <p className="font-bold text-slate-800 mb-0.5">
                  {attempt.playerName}
                </p>
                <p className="text-xs text-slate-500 mb-2">{medal.label}</p>
                <p className="font-display text-3xl font-bold gradient-text">
                  {attempt.score.total}
                </p>
                <div
                  className={`w-full mt-4 ${medal.height} bg-gradient-to-t ${medal.color} rounded-t-2xl flex items-start justify-center pt-4 text-white/90 text-xs`}
                >
                  <div className="text-center px-3">
                    <p className="font-medium">¥{attempt.packageConfig.activityPrice}</p>
                    <p className="opacity-75">{attempt.packageConfig.items.length}个项目</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Full Leaderboard */}
        <div className="bg-white rounded-2xl card-shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
              <ArrowLeftRight className="w-5 h-5 text-violet-500" />
              定价思路对比
            </h3>
            <p className="text-sm text-slate-500">
              共 {leaderboard.length} 个方案
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {leaderboard.map((attempt, idx) => (
              <AttemptRow
                key={attempt.id}
                attempt={attempt}
                rank={idx + 1}
                levelId={level.id}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-center mt-8">
          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
          >
            返回首页
          </button>
        </div>
      </div>
    </div>
  );
}

function AttemptRow({
  attempt,
  rank,
  levelId,
}: {
  attempt: PlayerAttempt;
  rank: number;
  levelId: string;
}) {
  const isMine = attempt.id.startsWith("attempt-");
  const radarData = [
    { subject: "利润", value: attempt.score.profit, fullMark: 100 },
    { subject: "易懂", value: attempt.score.clarity, fullMark: 100 },
    { subject: "执行", value: attempt.score.executability, fullMark: 100 },
    { subject: "承诺", value: attempt.score.commitment, fullMark: 100 },
  ];

  return (
    <details className="group">
      <summary className="cursor-pointer list-none px-6 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 ${
            rank <= 3
              ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {rank}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-medium text-slate-800">{attempt.playerName}</p>
            {isMine && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-dental-100 text-dental-700 font-medium">
                我的方案
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <PackageIcon className="w-3 h-3" />
              {attempt.packageConfig.items.length}项
            </span>
            <span className="flex items-center gap-1">
              <Target className="w-3 h-3" />
              ¥{attempt.packageConfig.activityPrice}
            </span>
            <span className="flex items-center gap-1">
              <Gift className="w-3 h-3" />
              {attempt.packageConfig.gifts.length}赠品
            </span>
            <span className="flex items-center gap-1">
              <RefreshCw className="w-3 h-3" />
              {attempt.packageConfig.followUpCount}复诊
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:block w-20 h-20">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" strokeWidth={0.5} />
                <Radar
                  dataKey="value"
                  stroke={isMine ? "#2563eb" : "#a78bfa"}
                  fill={isMine ? "#2563eb" : "#a78bfa"}
                  fillOpacity={0.3}
                  strokeWidth={1.5}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-right">
            <p className="font-display text-2xl font-bold gradient-text">
              {attempt.score.total}
            </p>
            <p className="text-xs text-slate-400">展开详情 ↓</p>
          </div>
        </div>
      </summary>
      <div className="px-6 pb-6 pt-2 bg-slate-50/50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-white border border-slate-100">
            <p className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-1.5">
              <PackageIcon className="w-4 h-4 text-dental-500" />
              套餐项目
            </p>
            <ul className="space-y-1.5">
              {attempt.packageConfig.items.map((pi) => {
                const item = getItemById(pi.itemId);
                return (
                  <li key={pi.itemId} className="text-sm text-slate-600 flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <User className="w-3 h-3 text-slate-400" />
                      {item?.name || pi.itemId}
                    </span>
                    <span className="text-slate-400">×{pi.quantity}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-white border border-slate-100">
              <p className="text-sm font-bold text-slate-700 mb-2">价格设置</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-slate-500">原价</span>
                  <p className="font-medium text-slate-700 line-through">¥{attempt.packageConfig.originalPrice}</p>
                </div>
                <div>
                  <span className="text-slate-500">活动价</span>
                  <p className="font-bold text-mint-600">¥{attempt.packageConfig.activityPrice}</p>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-100">
              <p className="text-sm font-bold text-slate-700 mb-2">增值服务</p>
              <div className="space-y-1.5 text-sm">
                <p className="text-slate-600">复诊次数：{attempt.packageConfig.followUpCount}次</p>
                <div className="flex flex-wrap gap-1">
                  {attempt.packageConfig.gifts.length > 0 ? (
                    attempt.packageConfig.gifts.map((g, i) => (
                      <span
                        key={i}
                        className="text-xs px-2 py-0.5 rounded-full bg-pink-100 text-pink-700"
                      >
                        🎁 {g}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">无赠品</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <ScoreBadge label="利润" value={attempt.score.profit} />
          <ScoreBadge label="易懂" value={attempt.score.clarity} />
          <ScoreBadge label="执行" value={attempt.score.executability} />
          <ScoreBadge label="承诺" value={attempt.score.commitment} />
        </div>
      </div>
    </details>
  );
}

function ScoreBadge({ label, value }: { label: string; value: number }) {
  const color =
    value >= 80
      ? "from-mint-400 to-emerald-500"
      : value >= 60
      ? "from-dental-400 to-blue-500"
      : value >= 40
      ? "from-amber-400 to-orange-500"
      : "from-rose-400 to-red-500";
  return (
    <div className={`p-3 rounded-xl bg-gradient-to-br ${color} text-white text-center`}>
      <p className="text-xs opacity-90">{label}</p>
      <p className="font-display text-xl font-bold">{value}</p>
    </div>
  );
}
