import { useParams, useNavigate } from "react-router-dom";
import {
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Handshake,
  Target,
  Sparkles,
  Trophy,
  ChevronRight,
  User,
  Gift,
  RefreshCw,
  Package,
  DollarSign,
} from "lucide-react";
import { getLevelById } from "@/data/levels";
import { levels } from "@/data/levels";
import { useGameStore } from "@/store/gameStore";
import { getItemById } from "@/data/items";
import type { PlayerAttempt, PackageConfig } from "@/types";

function summarizePlayerPackage(config: PackageConfig): string[] {
  return config.items.map((pi) => {
    const item = getItemById(pi.itemId);
    const name = item ? item.name : pi.itemId;
    return pi.quantity > 1 ? `${name}x${pi.quantity}` : name;
  });
}

export default function Review() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const level = id ? getLevelById(id) : undefined;
  const getAttemptsForLevel = useGameStore((s) => s.getAttemptsForLevel);

  if (!level) {
    return (
      <div className="container p-8 text-center">
        <p className="text-slate-500">关卡不存在</p>
      </div>
    );
  }

  const content = level.reviewContent;
  const currentIdx = levels.findIndex((l) => l.id === level.id);
  const nextLevel = levels[currentIdx + 1];
  const attempts = getAttemptsForLevel(level.id);
  const playerLatest: PlayerAttempt | undefined = attempts[0];

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white">
        <div className="container px-6 py-8">
          <p className="text-white/80 text-sm mb-1">案例复盘</p>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            {level.title}
          </h1>
          <p className="text-white/90 max-w-2xl">
            通过你的方案与优秀、错误方案对比，学习为什么某些套餐组合更适合该场景
          </p>
        </div>
      </div>

      <div className="container px-6 py-8 space-y-8">
        {/* Three-way Comparison */}
        <div className="bg-white rounded-2xl card-shadow overflow-hidden animate-fade-in">
          <div className="bg-gradient-to-r from-slate-700 to-slate-800 px-6 py-4">
            <h2 className="font-display text-xl font-bold text-white">
              三方案对比分析
            </h2>
            <p className="text-white/70 text-sm">
              玩家方案 · 优秀方案 · 常见错误，逐项对比看清差距
            </p>
          </div>
          <div className="p-6 overflow-x-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-[900px]">
              {/* Player Case */}
              <div className="rounded-xl border-2 border-dental-200 bg-dental-50/40 overflow-hidden">
                <div className="bg-gradient-to-r from-dental-500 to-blue-500 px-4 py-3 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">你的方案</h3>
                    {playerLatest ? (
                      <p className="text-white/80 text-xs">
                        得分 {playerLatest.score.total} 分
                      </p>
                    ) : (
                      <p className="text-white/80 text-xs">暂未提交</p>
                    )}
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <CompareRow
                    icon={<Package className="w-3.5 h-3.5" />}
                    label="套餐内容"
                  >
                    {playerLatest ? (
                      <ul className="space-y-1">
                        {summarizePlayerPackage(playerLatest.packageConfig).map(
                          (n, i) => (
                            <li
                              key={i}
                              className="text-xs text-slate-700 flex items-center gap-1"
                            >
                              <span className="w-1 h-1 rounded-full bg-dental-500" />
                              {n}
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <span className="text-xs text-slate-400">
                        去练习页提交一个方案吧
                      </span>
                    )}
                  </CompareRow>

                  <CompareRow
                    icon={<DollarSign className="w-3.5 h-3.5" />}
                    label="价格设置"
                  >
                    {playerLatest ? (
                      <div className="space-y-0.5">
                        <p className="text-xs text-slate-500 line-through">
                          原价 ¥{playerLatest.packageConfig.originalPrice}
                        </p>
                        <p className="text-sm font-bold text-dental-700">
                          活动价 ¥{playerLatest.packageConfig.activityPrice}
                        </p>
                        <p className="text-xs text-slate-500">
                          {(
                            (1 -
                              playerLatest.packageConfig.activityPrice /
                                playerLatest.packageConfig.originalPrice) *
                            10
                          ).toFixed(1)}
                          折
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </CompareRow>

                  <CompareRow
                    icon={<Gift className="w-3.5 h-3.5" />}
                    label="赠品设置"
                  >
                    {playerLatest &&
                    playerLatest.packageConfig.gifts.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {playerLatest.packageConfig.gifts.map((g, i) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-0.5 rounded-full bg-dental-100 text-dental-700"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">
                        {playerLatest ? "无赠品" : "-"}
                      </span>
                    )}
                  </CompareRow>

                  <CompareRow
                    icon={<RefreshCw className="w-3.5 h-3.5" />}
                    label="复诊次数"
                  >
                    {playerLatest ? (
                      <span className="text-sm font-bold text-dental-700">
                        {playerLatest.packageConfig.followUpCount} 次
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </CompareRow>

                  {playerLatest && (
                    <div className="pt-2 border-t border-dental-100">
                      <p className="text-xs font-medium text-dental-700 mb-1">
                        你的薄弱维度：
                      </p>
                      <p className="text-xs text-slate-600">
                        {playerLatest.score.topPriorityLabel}（
                        {playerLatest.score[playerLatest.score.topPriority]}分）
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Good Case */}
              <div className="rounded-xl border-2 border-mint-200 bg-mint-50/40 overflow-hidden">
                <div className="bg-gradient-to-r from-mint-500 to-emerald-500 px-4 py-3 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                    <ThumbsUp className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">优秀方案</h3>
                    <p className="text-white/80 text-xs">推荐学习</p>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <CompareRow
                    icon={<Package className="w-3.5 h-3.5" />}
                    label="套餐内容"
                  >
                    <ul className="space-y-1">
                      {content.goodCase.package.map((n, i) => (
                        <li
                          key={i}
                          className="text-xs text-slate-700 flex items-center gap-1"
                        >
                          <span className="w-1 h-1 rounded-full bg-mint-500" />
                          {n}
                        </li>
                      ))}
                    </ul>
                  </CompareRow>

                  <CompareRow
                    icon={<DollarSign className="w-3.5 h-3.5" />}
                    label="价格设置"
                  >
                    <div className="space-y-0.5">
                      <p className="text-xs text-slate-500 line-through">
                        原价 ¥{content.goodCase.price.original}
                      </p>
                      <p className="text-sm font-bold text-mint-700">
                        活动价 ¥{content.goodCase.price.activity}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(
                          (1 -
                            content.goodCase.price.activity /
                              content.goodCase.price.original) *
                          10
                        ).toFixed(1)}
                        折
                      </p>
                    </div>
                  </CompareRow>

                  <CompareRow
                    icon={<Gift className="w-3.5 h-3.5" />}
                    label="赠品设置"
                  >
                    <div className="flex flex-wrap gap-1">
                      {content.goodCase.gifts.map((g, i) => (
                        <span
                          key={i}
                          className="text-xs px-2 py-0.5 rounded-full bg-mint-100 text-mint-700"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </CompareRow>

                  <CompareRow
                    icon={<RefreshCw className="w-3.5 h-3.5" />}
                    label="复诊次数"
                  >
                    <span className="text-sm font-bold text-mint-700">
                      {content.goodCase.followUps} 次
                    </span>
                  </CompareRow>

                  <div className="pt-2 border-t border-mint-100">
                    <p className="text-xs font-medium text-mint-700 mb-1">
                      为什么这样设计：
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-3">
                      {content.goodCase.explanation[0]}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bad Case */}
              <div className="rounded-xl border-2 border-rose-200 bg-rose-50/40 overflow-hidden">
                <div className="bg-gradient-to-r from-rose-400 to-red-500 px-4 py-3 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                    <ThumbsDown className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">常见错误</h3>
                    <p className="text-white/80 text-xs">需要避免</p>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <CompareRow
                    icon={<Package className="w-3.5 h-3.5" />}
                    label="套餐内容"
                  >
                    <ul className="space-y-1">
                      {content.badCase.package.map((n, i) => (
                        <li
                          key={i}
                          className="text-xs text-slate-700 flex items-center gap-1"
                        >
                          <span className="w-1 h-1 rounded-full bg-rose-500" />
                          {n}
                        </li>
                      ))}
                    </ul>
                  </CompareRow>

                  <CompareRow
                    icon={<DollarSign className="w-3.5 h-3.5" />}
                    label="价格设置"
                  >
                    <div className="space-y-0.5">
                      <p className="text-xs text-slate-500 line-through">
                        原价 ¥{content.badCase.price.original}
                      </p>
                      <p className="text-sm font-bold text-rose-700">
                        活动价 ¥{content.badCase.price.activity}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(
                          (1 -
                            content.badCase.price.activity /
                              content.badCase.price.original) *
                          10
                        ).toFixed(1)}
                        折
                      </p>
                    </div>
                  </CompareRow>

                  <CompareRow
                    icon={<Gift className="w-3.5 h-3.5" />}
                    label="赠品设置"
                  >
                    {content.badCase.gifts.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {content.badCase.gifts.map((g, i) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-700"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">无赠品</span>
                    )}
                  </CompareRow>

                  <CompareRow
                    icon={<RefreshCw className="w-3.5 h-3.5" />}
                    label="复诊次数"
                  >
                    <span className="text-sm font-bold text-rose-700">
                      {content.badCase.followUps} 次
                    </span>
                  </CompareRow>

                  <div className="pt-2 border-t border-rose-100">
                    <p className="text-xs font-medium text-rose-700 mb-1">
                      问题出在哪：
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-3">
                      {content.badCase.explanation[0]}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Good Case Detail */}
        <div className="bg-white rounded-2xl card-shadow overflow-hidden animate-slide-up">
          <div className="bg-gradient-to-r from-mint-500 to-emerald-500 px-6 py-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <ThumbsUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                {content.goodCase.title}
              </h2>
              <p className="text-white/80 text-sm">值得学习的优秀方案</p>
            </div>
          </div>
          <div className="p-6">
            <CaseDetail
              pkg={content.goodCase.package}
              price={content.goodCase.price}
              gifts={content.goodCase.gifts}
              followUps={content.goodCase.followUps}
            />
            <div className="mt-6 space-y-3">
              {content.goodCase.explanation.map((text, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-4 rounded-xl bg-mint-50 border border-mint-100"
                >
                  <div className="w-7 h-7 rounded-full bg-mint-500 text-white flex items-center justify-center flex-shrink-0 text-sm font-bold">
                    {i + 1}
                  </div>
                  <p className="text-sm text-mint-900 leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bad Case Detail */}
        <div
          className="bg-white rounded-2xl card-shadow overflow-hidden animate-slide-up"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="bg-gradient-to-r from-rose-400 to-red-500 px-6 py-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <ThumbsDown className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                {content.badCase.title}
              </h2>
              <p className="text-white/80 text-sm">需要避免的常见错误</p>
            </div>
          </div>
          <div className="p-6">
            <CaseDetail
              pkg={content.badCase.package}
              price={content.badCase.price}
              gifts={content.badCase.gifts}
              followUps={content.badCase.followUps}
              isBad
            />
            <div className="mt-6 space-y-3">
              {content.badCase.explanation.map((text, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-100"
                >
                  <div className="w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center flex-shrink-0 text-sm font-bold">
                    !
                  </div>
                  <p className="text-sm text-rose-900 leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scripts */}
        <div
          className="bg-white rounded-2xl card-shadow overflow-hidden animate-slide-up"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="bg-gradient-to-r from-dental-500 to-blue-600 px-6 py-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                专业话术参考
              </h2>
              <p className="text-white/80 text-sm">口腔诊所常用的销售沟通话术</p>
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ScriptBubble
                icon={<Sparkles className="w-4 h-4" />}
                label="开场破冰"
                text={content.scripts.opening}
                color="bg-dental-50 border-dental-100 text-dental-900"
                bubbleColor="bg-dental-500"
              />
              <ScriptBubble
                icon={<Target className="w-4 h-4" />}
                label="价值塑造"
                text={content.scripts.valueProposition}
                color="bg-mint-50 border-mint-100 text-mint-900"
                bubbleColor="bg-mint-500"
              />
              <ScriptBubble
                icon={<Handshake className="w-4 h-4" />}
                label="异议处理"
                text={content.scripts.objectionHandling}
                color="bg-amber-50 border-amber-100 text-amber-900"
                bubbleColor="bg-amber-500"
              />
              <ScriptBubble
                icon={<Trophy className="w-4 h-4" />}
                label="促成成交"
                text={content.scripts.closing}
                color="bg-violet-50 border-violet-100 text-violet-900"
                bubbleColor="bg-violet-500"
              />
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-wrap gap-4 justify-center pt-4">
          <button
            onClick={() => navigate(`/level/${level.id}`)}
            className="px-6 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
          >
            再练一次
          </button>
          <button
            onClick={() => navigate(`/leaderboard/${level.id}`)}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
          >
            <Trophy className="w-5 h-5" />
            查看排行榜
          </button>
          {nextLevel && (
            <button
              onClick={() => navigate(`/level/${nextLevel.id}`)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-dental-500 to-mint-500 text-white font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
            >
              下一关
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CompareRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500 mb-1.5 flex items-center gap-1">
        {icon}
        {label}
      </p>
      {children}
    </div>
  );
}

function CaseDetail({
  pkg,
  price,
  gifts,
  followUps,
  isBad,
}: {
  pkg: string[];
  price: { original: number; activity: number };
  gifts: string[];
  followUps: number;
  isBad?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div
        className={`p-4 rounded-xl border ${
          isBad
            ? "bg-rose-50/50 border-rose-100"
            : "bg-mint-50/50 border-mint-100"
        }`}
      >
        <p className="text-xs font-medium text-slate-500 mb-2">套餐内容</p>
        <ul className="space-y-1.5">
          {pkg.map((item, i) => (
            <li
              key={i}
              className={`text-sm font-medium ${
                isBad ? "text-rose-800" : "text-mint-800"
              } flex items-center gap-2`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div
        className={`p-4 rounded-xl border ${
          isBad
            ? "bg-rose-50/50 border-rose-100"
            : "bg-mint-50/50 border-mint-100"
        }`}
      >
        <p className="text-xs font-medium text-slate-500 mb-2">价格设置</p>
        <div className="space-y-1">
          <p className={`text-sm ${isBad ? "text-rose-600" : "text-mint-600"}`}>
            原价：<span className="line-through">¥{price.original}</span>
          </p>
          <p
            className={`text-xl font-display font-bold ${
              isBad ? "text-rose-700" : "text-mint-700"
            }`}
          >
            活动价：¥{price.activity}
          </p>
          <p className={`text-xs ${isBad ? "text-rose-500" : "text-mint-500"}`}>
            折扣力度：
            {((1 - price.activity / price.original) * 10).toFixed(1)}折
          </p>
        </div>
      </div>

      <div
        className={`p-4 rounded-xl border ${
          isBad
            ? "bg-rose-50/50 border-rose-100"
            : "bg-mint-50/50 border-mint-100"
        }`}
      >
        <p className="text-xs font-medium text-slate-500 mb-2">增值服务</p>
        <div className="space-y-1">
          <p className={`text-sm ${isBad ? "text-rose-800" : "text-mint-800"}`}>
            复诊次数：<span className="font-bold">{followUps}次</span>
          </p>
          <div className="flex flex-wrap gap-1 mt-2">
            {gifts.length > 0 ? (
              gifts.map((g, i) => (
                <span
                  key={i}
                  className={`text-xs px-2 py-1 rounded-full ${
                    isBad
                      ? "bg-rose-100 text-rose-700"
                      : "bg-mint-100 text-mint-700"
                  }`}
                >
                  🎁 {g}
                </span>
              ))
            ) : (
              <span
                className={`text-xs ${isBad ? "text-rose-500" : "text-mint-500"}`}
              >
                无赠品
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ScriptBubble({
  icon,
  label,
  text,
  color,
  bubbleColor,
}: {
  icon: React.ReactNode;
  label: string;
  text: string;
  color: string;
  bubbleColor: string;
}) {
  return (
    <div className={`p-4 rounded-xl border ${color}`}>
      <div className="flex items-center gap-2 mb-3">
        <div
          className={`w-7 h-7 rounded-full ${bubbleColor} text-white flex items-center justify-center`}
        >
          {icon}
        </div>
        <span className="font-bold text-sm">{label}</span>
      </div>
      <div className="relative">
        <div className="absolute -left-1 top-0 w-3 h-3 bg-current rotate-45 opacity-20" />
        <p className="text-sm leading-relaxed relative pl-2">「{text}」</p>
      </div>
    </div>
  );
}
