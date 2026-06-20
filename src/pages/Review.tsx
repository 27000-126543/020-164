import { useState } from "react";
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
  Star,
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  TrendingDown,
  TrendingUp,
  Zap,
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
  const attempts = useGameStore((s) =>
    s.attempts.filter((a) => a.levelId === id)
  );

  const [selectedFavoriteId, setSelectedFavoriteId] = useState<string | null>(null);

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
  const favorites = attempts.filter((a) => a.favorited);
  const resolvedId = selectedFavoriteId && favorites.some((f) => f.id === selectedFavoriteId)
    ? selectedFavoriteId
    : favorites[0]?.id ?? attempts[0]?.id;
  const playerLatest: PlayerAttempt | undefined = attempts.find((a) => a.id === resolvedId);
  const usedFavorite = !!playerLatest?.favorited;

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
        {/* Favorite Selector */}
        {favorites.length > 1 && (
          <div className="bg-white rounded-2xl card-shadow p-5 animate-fade-in">
            <div className="flex items-center gap-2 mb-3">
              <Star className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-slate-800">选择对比方案</h3>
              <span className="text-xs text-slate-400">
                从收藏方案中选一个和优秀/错误方案对比
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {favorites.map((fav, idx) => {
                const isSelected = fav.id === resolvedId;
                return (
                  <button
                    key={fav.id}
                    onClick={() => setSelectedFavoriteId(fav.id)}
                    className={`px-3 py-2 rounded-xl text-left transition-all border-2 ${
                      isSelected
                        ? "bg-amber-50 border-amber-400 shadow-sm"
                        : "bg-slate-50 border-slate-200 hover:border-amber-300 hover:bg-amber-50/50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                          isSelected
                            ? "bg-amber-500 text-white"
                            : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div>
                        <p className={`text-xs font-bold ${isSelected ? "text-amber-700" : "text-slate-600"}`}>
                          {fav.score.total} 分
                        </p>
                        <p className="text-[10px] text-slate-400 max-w-[120px] truncate">
                          ¥{fav.packageConfig.activityPrice} · {fav.packageConfig.items.reduce((s, i) => s + i.quantity, 0)}项
                          {fav.note ? ` · ${fav.note.slice(0, 10)}` : ""}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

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
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-bold text-white text-sm">你的方案</h3>
                      {usedFavorite && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-400/90 text-amber-900 flex items-center gap-0.5 font-bold">
                          <Star className="w-3 h-3 fill-current" />
                          收藏优先
                        </span>
                      )}
                    </div>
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
                    <div className="pt-2 border-t border-dental-100 space-y-2">
                      <p className="text-xs font-medium text-dental-700">
                        你的薄弱维度：
                      </p>
                      <p className="text-xs text-slate-600">
                        {playerLatest.score.topPriorityLabel}（
                        {playerLatest.score[playerLatest.score.topPriority]}分）
                      </p>
                      {playerLatest.note && (
                        <div className="pt-2 border-t border-dental-100/60">
                          <p className="text-[10px] font-medium text-dental-600 mb-1 flex items-center gap-1">
                            <MessageSquare className="w-3 h-3" />
                            我的备注
                          </p>
                          <p className="text-xs text-slate-600 bg-white/60 rounded-lg p-2">
                            {playerLatest.note}
                          </p>
                        </div>
                      )}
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

        {/* Key Differences Summary */}
        {playerLatest && (
          <div className="bg-white rounded-2xl card-shadow overflow-hidden animate-fade-in">
            <div className="bg-gradient-to-r from-violet-500 to-purple-600 px-6 py-4">
              <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                <Zap className="w-5 h-5" />
                关键差异总结
              </h2>
              <p className="text-white/80 text-sm">
                看清和优秀方案的差距，以及你比错误方案好在哪里
              </p>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Gap vs Good */}
              <div className="p-4 rounded-xl bg-mint-50 border border-mint-100">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-mint-500 text-white flex items-center justify-center">
                    <TrendingDown className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-mint-800">
                      和优秀方案比，差在哪
                    </p>
                    <p className="text-[10px] text-mint-600">
                      总分差 {playerLatest.score.total - 90} 分（优秀约90分水平）
                    </p>
                  </div>
                </div>
                <ul className="space-y-1.5">
                  {analyzeGapVsGood(playerLatest, content.goodCase).map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-xs text-mint-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-mint-400 mt-1.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Advantage vs Bad */}
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-100">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-500 text-white flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-rose-800">
                      比错误方案好在哪
                    </p>
                    <p className="text-[10px] text-rose-600">
                      总分领先 {playerLatest.score.total - 40} 分（错误约40分水平）
                    </p>
                  </div>
                </div>
                <ul className="space-y-1.5">
                  {analyzeAdvantageVsBad(playerLatest, content.badCase).map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-xs text-rose-800">
                      <CheckCircle2 className="w-3.5 h-3.5 text-rose-500 mt-0.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Scripts Comparison */}
        <div className="bg-white rounded-2xl card-shadow overflow-hidden animate-fade-in">
          <div className="bg-gradient-to-r from-amber-500 to-rose-500 px-6 py-4">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              话术对比
            </h2>
            <p className="text-white/80 text-sm">
              开场 · 价值说明 · 异议处理 · 促单成交，四种场景看清差异
            </p>
          </div>
          <div className="p-6 overflow-x-auto">
            <div className="min-w-[900px] space-y-3">
              {/* Header */}
              <div className="grid grid-cols-12 gap-3 text-xs font-bold text-slate-600">
                <div className="col-span-3 flex items-center gap-1 pl-2">
                  <Target className="w-3.5 h-3.5" />
                  沟通场景
                </div>
                <div className="col-span-3 p-2 rounded-lg bg-dental-100 text-dental-700 text-center flex items-center justify-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  你的方案（建议话术）
                </div>
                <div className="col-span-3 p-2 rounded-lg bg-mint-100 text-mint-700 text-center flex items-center justify-center gap-1">
                  <ThumbsUp className="w-3.5 h-3.5" />
                  优秀方案话术
                </div>
                <div className="col-span-3 p-2 rounded-lg bg-rose-100 text-rose-700 text-center flex items-center justify-center gap-1">
                  <ThumbsDown className="w-3.5 h-3.5" />
                  常见错误话术
                </div>
              </div>

              {/* Opening */}
              <ScriptRow
                label="开场破冰"
                icon={<Sparkles className="w-4 h-4" />}
                playerScript={
                  playerLatest
                    ? generatePlayerOpening(level.title, playerLatest.packageConfig.activityPrice)
                    : "先提交方案，系统会根据你的方案特点给出建议话术"
                }
                goodScript={content.scripts.opening}
                badScript={generateBadScript("opening")}
                playerColor="dental"
              />

              {/* Value Proposition */}
              <ScriptRow
                label="价值说明"
                icon={<Sparkles className="w-4 h-4" />}
                playerScript={
                  playerLatest
                    ? generatePlayerValue(
                        summarizePlayerPackage(playerLatest.packageConfig).join("+") ||
                          "套餐内项目",
                        playerLatest.packageConfig.originalPrice,
                        playerLatest.packageConfig.activityPrice,
                        playerLatest.packageConfig.gifts
                      )
                    : "先提交方案，系统会根据你的项目和价格生成对应推荐话术"
                }
                goodScript={content.scripts.valueProposition}
                badScript={generateBadScript("value")}
                playerColor="dental"
              />

              {/* Objection Handling */}
              <ScriptRow
                label="异议处理"
                icon={<Sparkles className="w-4 h-4" />}
                playerScript={
                  playerLatest
                    ? generatePlayerObjection(
                        playerLatest.packageConfig.activityPrice,
                        level.idealPriceRange,
                        playerLatest.packageConfig.followUpCount,
                        playerLatest.packageConfig.gifts
                      )
                    : "先提交方案，系统会针对常见异议给出应对建议"
                }
                goodScript={content.scripts.objectionHandling}
                badScript={generateBadScript("objection")}
                playerColor="dental"
              />

              {/* Closing */}
              <ScriptRow
                label="促单成交"
                icon={<Sparkles className="w-4 h-4" />}
                playerScript={
                  playerLatest
                    ? generatePlayerClosing(
                        playerLatest.packageConfig.gifts,
                        playerLatest.packageConfig.followUpCount
                      )
                    : "先提交方案，系统会根据你的赠品和复诊次数生成促单建议"
                }
                goodScript={content.scripts.closing}
                badScript={generateBadScript("closing")}
                playerColor="dental"
              />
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

function ScriptRow({
  label,
  icon,
  playerScript,
  goodScript,
  badScript,
}: {
  label: string;
  icon: React.ReactNode;
  playerScript: string;
  goodScript: string;
  badScript: string;
  playerColor?: "dental" | "mint" | "rose";
}) {
  const playerIssues = analyzePlayerScriptIssues(playerScript, goodScript);
  return (
    <div className="grid grid-cols-12 gap-3 items-stretch">
      <div className="col-span-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
        <div className="w-7 h-7 rounded-full bg-slate-400 text-white flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
        <div>
          <p className="text-xs font-bold text-slate-700">{label}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">场景描述</p>
        </div>
      </div>
      <div className="col-span-3 p-3 rounded-xl bg-dental-50 border border-dental-200">
        <div className="flex items-start gap-2 mb-1.5">
          {playerIssues.length > 0 ? (
            <AlertCircle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5 text-mint-500 flex-shrink-0 mt-0.5" />
          )}
          <p className="text-xs leading-relaxed text-dental-900">
            「{playerScript}」
          </p>
        </div>
        {playerIssues.length > 0 && (
          <p className="text-[10px] text-amber-600 mt-1 pt-1 border-t border-dental-200/60">
            ⚠️ {playerIssues.join("；")}
          </p>
        )}
      </div>
      <div className="col-span-3 p-3 rounded-xl bg-mint-50 border border-mint-200">
        <div className="flex items-start gap-2 mb-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-mint-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed text-mint-900">
            「{goodScript}」
          </p>
        </div>
        <p className="text-[10px] text-mint-600 mt-1 pt-1 border-t border-mint-200/60">
          ✅ 抓住患者真实痛点，用专业感建立信任
        </p>
      </div>
      <div className="col-span-3 p-3 rounded-xl bg-rose-50 border border-rose-200">
        <div className="flex items-start gap-2 mb-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed text-rose-900">
            「{badScript}」
          </p>
        </div>
        <p className="text-[10px] text-rose-600 mt-1 pt-1 border-t border-rose-200/60">
          ❌ 容易引起患者反感或不信任
        </p>
      </div>
    </div>
  );
}

function analyzePlayerScriptIssues(player: string, good: string): string[] {
  const issues: string[] = [];
  if (player.length < 8) {
    issues.push("话术太短，信息传递不足");
  }
  if (!/[，。！？、]/.test(player)) {
    issues.push("缺少自然停顿，容易像推销");
  }
  const hasProfessional = /检查|专业|医生|建议|适合|方案/.test(player);
  if (!hasProfessional) {
    issues.push("缺少专业背书");
  }
  return issues.slice(0, 2);
}

function generatePlayerOpening(levelTitle: string, price: number): string {
  const priceLevel =
    price < 200
      ? "亲民体验"
      : price < 600
      ? "性价比高"
      : price < 1500
      ? "品质之选"
      : "尊贵定制";
  return `您好！欢迎来到我们${levelTitle.slice(0, 4)}门诊，今天为您带来一款${priceLevel}的专属套餐，仅需¥${price}就能享受完整口腔护理~`;
}

function generatePlayerValue(
  items: string,
  originalPrice: number,
  activityPrice: number,
  gifts: string[]
): string {
  const discount =
    originalPrice > 0
      ? Math.round((1 - activityPrice / originalPrice) * 100)
      : 30;
  const giftText = gifts.length > 0 ? `，再送您${gifts.join("和")}` : "";
  return `这个套餐包含${items}，原价要¥${originalPrice}，现在活动价只要¥${activityPrice}，相当于省了${discount}%${giftText}，相当于做一次检查的钱享受全套服务，非常划算。`;
}

function generatePlayerObjection(
  activityPrice: number,
  idealRange: { min: number; max: number },
  followUps: number,
  gifts: string[]
): string {
  const isLow = activityPrice < idealRange.min;
  const isHigh = activityPrice > idealRange.max;
  if (isLow) {
    return `您放心，虽然价格比平时低${Math.round(
      ((idealRange.min - activityPrice) / idealRange.min) * 100
    )}%，但这是针对${gifts.length > 0 ? "活动推广" : "引流"}做的专属政策，所有项目都是标准流程，${followUps > 0 ? `还包含${followUps}次复诊` : "效果有保障"}，不会因为价格低就打折扣。`;
  }
  if (isHigh) {
    return `您看，这个套餐用的都是品质材料和专业医生操作，一次投入可以解决${followUps + 1}次就诊的问题，${gifts.length > 0 ? `还送${gifts.join("、")}，` : ""}平均下来每次其实很划算，更重要的是效果有保障。`;
  }
  return `非常理解您的顾虑，您可以对比一下市面上同类套餐，我们这个价格${idealRange.min < 500 ? "非常亲民" : "已经是活动价"}，而且还包含${followUps}次复诊和专业的术后指导，很多老顾客都反馈物超所值。`;
}

function generatePlayerClosing(gifts: string[], followUps: number): string {
  const giftText =
    gifts.length > 0
      ? `而且赠品数量有限，今天下单就送${gifts.join("和")}`
      : "而且活动就剩最后2天";
  const followText =
    followUps > 0
      ? `，之后您有任何问题都可以预约复诊，我们全程负责`
      : "";
  return `今天是活动专属价${giftText}，您现在下单还能优先安排最好的时间段${followText}，要不要我先帮您锁定这个名额？`;
}

function generateBadScript(type: "opening" | "value" | "objection" | "closing"): string {
  const map = {
    opening: "哎！你好，我们在搞活动，快过来看看这个套餐，特别便宜！不买也没关系。",
    value: "这个套餐东西挺多的，原价我们也不知道多少反正现在很便宜，你就买这个吧我能赚点提成。",
    objection: "哎呀这个已经很便宜了，你嫌贵就去别家看看，反正我们生意好不差你这一个。",
    closing: "赶紧买吧，再不买就没了，你看别人都抢着要，别墨迹了行不行？",
  };
  return map[type];
}

interface ReviewCase {
  package: string[];
  price: { original: number; activity: number };
  gifts: string[];
  followUps: number;
}

function analyzeGapVsGood(player: PlayerAttempt, good: ReviewCase): string[] {
  const gaps: string[] = [];
  const playerItemCount = player.packageConfig.items.reduce(
    (s, i) => s + i.quantity,
    0
  );
  const goodItemCount = good.package.length;
  const playerDiscount =
    player.packageConfig.originalPrice > 0
      ? (1 -
          player.packageConfig.activityPrice /
            player.packageConfig.originalPrice) *
        10
      : 0;
  const goodDiscount =
    (1 - good.price.activity / good.price.original) * 10;

  const priceDiff = Math.abs(
    player.packageConfig.activityPrice - good.price.activity
  );
  if (priceDiff > good.price.activity * 0.2) {
    if (player.packageConfig.activityPrice < good.price.activity) {
      gaps.push(
        `活动价 ¥${player.packageConfig.activityPrice} 比优秀方案低 ¥${
          good.price.activity - player.packageConfig.activityPrice
        }，可能牺牲了利润空间`
      );
    } else {
      gaps.push(
        `活动价 ¥${player.packageConfig.activityPrice} 比优秀方案高 ¥${
          player.packageConfig.activityPrice - good.price.activity
        }，可能影响转化率`
      );
    }
  }

  if (Math.abs(playerItemCount - goodItemCount) >= 2) {
    if (playerItemCount > goodItemCount) {
      gaps.push(
        `${playerItemCount}个项目比优秀方案多 ${
          playerItemCount - goodItemCount
        }个，信息可能不够聚焦`
      );
    } else {
      gaps.push(
        `${playerItemCount}个项目比优秀方案少 ${
          goodItemCount - playerItemCount
        }个，价值感可能不够`
      );
    }
  }

  if (
    player.packageConfig.gifts.length !== good.gifts.length &&
    good.gifts.length > 0
  ) {
    if (player.packageConfig.gifts.length < good.gifts.length) {
      gaps.push(
        `赠品比优秀方案少 ${
          good.gifts.length - player.packageConfig.gifts.length
        }个，吸引力可以再加强`
      );
    }
  }

  if (
    player.packageConfig.followUpCount !== good.followUps &&
    good.followUps > 0
  ) {
    if (player.packageConfig.followUpCount < good.followUps) {
      gaps.push(
        `${player.packageConfig.followUpCount}次复诊比优秀方案少，错失了二次转化机会`
      );
    }
  }

  const discountDiff = Math.abs(playerDiscount - goodDiscount);
  if (discountDiff > 1.5 && playerDiscount > 0) {
    gaps.push(
      `${playerDiscount.toFixed(1)}折的优惠力度和优秀方案的 ${goodDiscount.toFixed(1)}折有差距`
    );
  }

  const weakDims: { key: "profit" | "clarity" | "executability" | "commitment"; label: string }[] = [
    { key: "profit", label: "利润合理性" },
    { key: "clarity", label: "患者易懂性" },
    { key: "executability", label: "医生可执行性" },
    { key: "commitment", label: "承诺清晰度" },
  ];
  const weakDim = weakDims.find((d) => player.score[d.key] < 70);
  if (weakDim) {
    gaps.push(
      `${weakDim.label}只有 ${player.score[weakDim.key]}分，是主要失分点`
    );
  }

  if (gaps.length === 0) {
    gaps.push("整体和优秀方案很接近，继续保持！可以尝试挑战更高难度");
  }

  return gaps.slice(0, 4);
}

function analyzeAdvantageVsBad(
  player: PlayerAttempt,
  bad: ReviewCase
): string[] {
  const advantages: string[] = [];
  const playerItemCount = player.packageConfig.items.reduce(
    (s, i) => s + i.quantity,
    0
  );
  const badItemCount = bad.package.length;

  if (player.score.total > 50) {
    advantages.push(
      `总分 ${player.score.total} 分明显高于错误方案的约40分水平`
    );
  }

  if (
    player.packageConfig.originalPrice > player.packageConfig.activityPrice &&
    bad.price.original <= bad.price.activity
  ) {
    advantages.push("设置了合理的原价-活动价差额，有真实的优惠感");
  }

  if (playerItemCount > 0 && playerItemCount <= 4) {
    advantages.push(`${playerItemCount}个项目数量适中，不像错误方案那样混乱`);
  }

  if (
    player.packageConfig.followUpCount > 0 &&
    player.packageConfig.followUpCount <= 3
  ) {
    advantages.push("有复诊设计，给医生留了跟进和转化的空间");
  }

  if (player.packageConfig.gifts.length > 0 && bad.gifts.length === 0) {
    advantages.push("有赠品增加吸引力，错误方案完全没有赠品");
  }

  if (player.score.commitment >= 60) {
    advantages.push("承诺清晰度做得不错，减少了消费纠纷的风险");
  }

  if (player.score.profit >= 50) {
    advantages.push("利润设计在合理范围，不会像错误方案那样亏本或虚高");
  }

  if (advantages.length === 0) {
    advantages.push("还需要继续努力，目前和错误方案拉开的差距不大");
  }

  return advantages.slice(0, 4);
}
