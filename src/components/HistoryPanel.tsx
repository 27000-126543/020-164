import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  History,
  FileText,
  Copy,
  TrendingUp,
  Calendar,
  Target,
  Package,
  Gift,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Star,
  StarOff,
  Pencil,
  Save,
  Filter,
  X,
} from "lucide-react";
import type { PlayerAttempt, LevelDraft, PackageConfig, TrainingGoal } from "@/types";
import { TRAINING_GOAL_LABELS } from "@/types";
import { getItemById } from "@/data/items";
import { useGameStore } from "@/store/gameStore";

interface Props {
  levelId: string;
  draft?: LevelDraft;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function summarizePackage(config: PackageConfig): string {
  const names = config.items.map((pi) => {
    const item = getItemById(pi.itemId);
    if (!item) return pi.itemId;
    return pi.quantity > 1 ? `${item.name}x${pi.quantity}` : item.name;
  });
  return names.length > 0 ? names.join(" + ") : "(空套餐)";
}

type FilterMode = "all" | "favorites";

export default function HistoryPanel({ levelId, draft }: Props) {
  const loadAttemptAsDraft = useGameStore((s) => s.loadAttemptAsDraft);
  const loadDraft = useGameStore((s) => s.loadDraft);
  const deleteDraft = useGameStore((s) => s.deleteDraft);
  const currentLevelId = useGameStore((s) => s.currentLevelId);
  const toggleFavorite = useGameStore((s) => s.toggleFavorite);
  const updateAttemptNote = useGameStore((s) => s.updateAttemptNote);
  const attempts = useGameStore((s) =>
    s.attempts.filter((a) => a.levelId === levelId)
  );

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleLoadAttempt = (attempt: PlayerAttempt) => {
    loadAttemptAsDraft(attempt);
  };

  const startEditNote = (attempt: PlayerAttempt) => {
    setEditingNoteId(attempt.id);
    setNoteDraft(attempt.note || "");
  };

  const saveNote = (attemptId: string) => {
    updateAttemptNote(attemptId, noteDraft.trim());
    setEditingNoteId(null);
    setNoteDraft("");
  };

  const displayedAttempts =
    filterMode === "favorites"
      ? attempts.filter((a) => a.favorited)
      : attempts;

  const favoriteCount = attempts.filter((a) => a.favorited).length;

  const chartData = [...attempts]
    .reverse()
    .slice(-10)
    .map((a, i) => ({
      name: `#${i + 1}`,
      score: a.score.total,
      profit: a.score.profit,
      clarity: a.score.clarity,
      executability: a.score.executability,
      commitment: a.score.commitment,
    }));

  return (
    <div className="bg-white rounded-2xl card-shadow overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <History className="w-5 h-5 text-violet-500" />
          我的方案
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterMode("all")}
            className={`px-3 py-1 text-xs rounded-lg transition-colors flex items-center gap-1 ${
              filterMode === "all"
                ? "bg-violet-500 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <History className="w-3 h-3" />
            全部 ({attempts.length})
          </button>
          <button
            onClick={() => setFilterMode("favorites")}
            className={`px-3 py-1 text-xs rounded-lg transition-colors flex items-center gap-1 ${
              filterMode === "favorites"
                ? "bg-amber-500 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Star className="w-3 h-3 fill-current" />
            收藏 ({favoriteCount})
          </button>
        </div>
      </div>

      {/* Current Draft */}
      <div className="p-4 border-b border-slate-100 bg-violet-50/30">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-violet-500" />
            <span className="font-medium text-sm text-slate-700">当前草稿</span>
          </div>
          {draft && (
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatTime(draft.savedAt)} 自动保存
            </span>
          )}
        </div>
        {draft && draft.packageConfig.items.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm text-slate-600 line-clamp-2">
              {summarizePackage(draft.packageConfig)}
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span>
                <span className="line-through">
                  ¥{draft.packageConfig.originalPrice}
                </span>
                {" → "}
                <span className="font-bold text-mint-600">
                  ¥{draft.packageConfig.activityPrice}
                </span>
              </span>
              {draft.packageConfig.gifts.length > 0 && (
                <span className="flex items-center gap-1">
                  <Gift className="w-3 h-3" />
                  {draft.packageConfig.gifts.length}赠品
                </span>
              )}
              <span className="flex items-center gap-1">
                <RefreshCw className="w-3 h-3" />
                {draft.packageConfig.followUpCount}次
              </span>
            </div>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => loadDraft(levelId)}
                disabled={currentLevelId !== levelId}
                className="px-3 py-1 text-xs rounded-lg bg-violet-500 text-white hover:bg-violet-600 disabled:opacity-50 transition-colors flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                恢复此草稿
              </button>
              <button
                onClick={() => deleteDraft(levelId)}
                className="px-3 py-1 text-xs rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
              >
                清除
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            暂无草稿，编辑方案时会自动保存
          </p>
        )}
      </div>

      {/* Score Trend Chart */}
      {attempts.length >= 2 && (
        <div className="p-4 border-b border-slate-100">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-mint-500" />
            <span className="font-medium text-sm text-slate-700">
              分数变化趋势
            </span>
            <span className="text-xs text-slate-400 ml-auto">
              最近 {chartData.length} 次
            </span>
          </div>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  stroke="#94a3b8"
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 10 }}
                  stroke="#94a3b8"
                />
                <Tooltip
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 8,
                    border: "1px solid #e2e8f0",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={{ fill: "#2563eb", r: 4 }}
                  name="总分"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Attempt History */}
      <div className="max-h-[480px] overflow-y-auto no-scrollbar">
        {displayedAttempts.length === 0 ? (
          <div className="p-8 text-center">
            {filterMode === "favorites" ? (
              <>
                <Star className="w-10 h-10 text-amber-300 mx-auto mb-2" />
                <p className="text-sm text-slate-400">还没有收藏任何方案</p>
                <p className="text-xs text-slate-300 mt-1">
                  点击方案旁边的 ⭐ 可收藏需要复盘的版本
                </p>
              </>
            ) : (
              <>
                <Target className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-400">还没有提交过方案</p>
                <p className="text-xs text-slate-300 mt-1">
                  提交后可在这里查看历史记录
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {displayedAttempts.map((attempt, idx) => {
              const expanded = expandedId === attempt.id;
              const passed = attempt.score.total >= 60;
              const editing = editingNoteId === attempt.id;
              return (
                <div key={attempt.id} className="animate-fade-in">
                  <div
                    className="p-4 cursor-pointer hover:bg-slate-50 transition-colors"
                    onClick={() => toggleExpand(attempt.id)}
                  >
                    <div className="flex items-start justify-between mb-1 gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(attempt.id);
                          }}
                          className={`flex-shrink-0 transition-colors ${
                            attempt.favorited
                              ? "text-amber-500"
                              : "text-slate-300 hover:text-amber-400"
                          }`}
                        >
                          {attempt.favorited ? (
                            <Star className="w-4 h-4 fill-current" />
                          ) : (
                            <StarOff className="w-4 h-4" />
                          )}
                        </button>
                        <span className="text-xs text-slate-400 w-8 flex-shrink-0">
                          #{attempts.length - idx}
                        </span>
                        <span
                          className={`font-display text-xl font-bold flex-shrink-0 ${
                            passed ? "text-mint-600" : "text-amber-600"
                          }`}
                        >
                          {attempt.score.total}
                        </span>
                        {passed ? (
                          <CheckCircle2 className="w-4 h-4 text-mint-500 flex-shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                        )}
                        {attempt.trainingGoal &&
                          attempt.trainingGoal !== "none" && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-100 text-violet-700 flex-shrink-0">
                              {TRAINING_GOAL_LABELS[attempt.trainingGoal].replace(
                                "重点练",
                                ""
                              )}
                            </span>
                          )}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs text-slate-400">
                          {formatTime(attempt.createdAt)}
                        </span>
                        {expanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 pl-6 line-clamp-1">
                      {summarizePackage(attempt.packageConfig)}
                    </p>
                    <div className="flex items-center gap-3 pl-6 mt-1 flex-wrap">
                      <span className="text-xs text-mint-600">
                        ¥{attempt.packageConfig.activityPrice}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-0.5">
                        <Package className="w-3 h-3" />
                        {attempt.packageConfig.items.reduce(
                          (s, i) => s + i.quantity,
                          0
                        )}
                        项
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-0.5">
                        <Gift className="w-3 h-3" />
                        {attempt.packageConfig.gifts.length}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-0.5">
                        <RefreshCw className="w-3 h-3" />
                        {attempt.packageConfig.followUpCount}
                      </span>
                      {attempt.note && !editing && (
                        <span className="text-xs text-dental-600 bg-dental-50 px-1.5 py-0.5 rounded line-clamp-1 max-w-[180px]">
                          📝 {attempt.note}
                        </span>
                      )}
                    </div>
                  </div>

                  {expanded && (
                    <div className="px-4 pb-4 pl-8 animate-fade-in">
                      <div className="p-3 bg-slate-50 rounded-xl space-y-3">
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-slate-500">利润：</span>
                            <span className="font-medium text-slate-700">
                              {attempt.score.profit}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500">易懂：</span>
                            <span className="font-medium text-slate-700">
                              {attempt.score.clarity}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500">执行：</span>
                            <span className="font-medium text-slate-700">
                              {attempt.score.executability}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500">承诺：</span>
                            <span className="font-medium text-slate-700">
                              {attempt.score.commitment}
                            </span>
                          </div>
                        </div>
                        <div className="pt-2 border-t border-slate-200">
                          <p className="text-xs text-slate-500 mb-1">
                            套餐内容：
                          </p>
                          <p className="text-xs text-slate-700">
                            {summarizePackage(attempt.packageConfig)}
                          </p>
                        </div>

                        {/* Note Section */}
                        <div className="pt-2 border-t border-slate-200">
                          {editing ? (
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Pencil className="w-3 h-3 text-dental-500" />
                                <span className="text-xs text-slate-500">
                                  编辑复盘备注：
                                </span>
                              </div>
                              <textarea
                                value={noteDraft}
                                onChange={(e) => setNoteDraft(e.target.value)}
                                placeholder="记录一下这个方案的特点、为什么这样设计、下次想怎么改进..."
                                onClick={(e) => e.stopPropagation()}
                                className="w-full p-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-dental-400 resize-none"
                                rows={2}
                              />
                              <div className="flex gap-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    saveNote(attempt.id);
                                  }}
                                  className="px-3 py-1 text-xs rounded-lg bg-dental-500 text-white hover:bg-dental-600 transition-colors flex items-center gap-1"
                                >
                                  <Save className="w-3 h-3" />
                                  保存
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingNoteId(null);
                                  }}
                                  className="px-3 py-1 text-xs rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors flex items-center gap-1"
                                >
                                  <X className="w-3 h-3" />
                                  取消
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-slate-500 mb-1">
                                  复盘备注：
                                </p>
                                <p className="text-xs text-slate-700 whitespace-pre-wrap">
                                  {attempt.note || (
                                    <span className="text-slate-400">
                                      还没写备注，点右边铅笔记录一下吧
                                    </span>
                                  )}
                                </p>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  startEditNote(attempt);
                                }}
                                className="p-1.5 text-slate-400 hover:text-dental-500 hover:bg-dental-50 rounded-lg transition-colors flex-shrink-0"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                          <div className="text-xs">
                            <span className="text-slate-500">
                              原价 ¥{attempt.packageConfig.originalPrice}
                            </span>
                            {" → "}
                            <span className="font-bold text-mint-600">
                              活动价 ¥{attempt.packageConfig.activityPrice}
                            </span>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLoadAttempt(attempt);
                            }}
                            disabled={currentLevelId !== levelId}
                            className="px-3 py-1 text-xs rounded-lg bg-dental-500 text-white hover:bg-dental-600 disabled:opacity-50 transition-colors flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" />
                            复制此方案
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
