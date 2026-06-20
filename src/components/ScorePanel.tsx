import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import type { ScoreResult, AdjustmentSuggestion, TrainingGoal, GoalCoaching } from "@/types";
import { TrendingUp, Eye, Stethoscope, ShieldCheck, Lightbulb, ArrowRight, Zap, Target, Award, AlertTriangle, BookOpen, ChevronRight, ThumbsUp, CheckCircle2, Settings, RefreshCw } from "lucide-react";

interface Props {
  score: ScoreResult;
  passScore: number;
  onApplySuggestion?: (suggestion: AdjustmentSuggestion) => void;
  trainingGoal?: TrainingGoal;
}

const priorityConfig = {
  high: {
    label: "高优先级",
    color: "bg-red-50 border-red-200 text-red-700",
    badgeColor: "bg-red-500",
  },
  medium: {
    label: "中优先级",
    color: "bg-amber-50 border-amber-200 text-amber-700",
    badgeColor: "bg-amber-500",
  },
  low: {
    label: "低优先级",
    color: "bg-slate-50 border-slate-200 text-slate-600",
    badgeColor: "bg-slate-400",
  },
};

export default function ScorePanel({ score, passScore, onApplySuggestion, trainingGoal = "none" }: Props) {
  const data = [
    { subject: "利润合理性", value: score.profit, fullMark: 100 },
    { subject: "患者易懂性", value: score.clarity, fullMark: 100 },
    { subject: "医生可执行性", value: score.executability, fullMark: 100 },
    { subject: "承诺清晰度", value: score.commitment, fullMark: 100 },
  ];

  const passed = score.total >= passScore;

  const dimensions = [
    {
      label: "利润合理性",
      value: score.profit,
      icon: <TrendingUp className="w-4 h-4" />,
      feedback: score.feedback.profit,
      color: "from-emerald-400 to-mint-500",
      bgColor: "bg-mint-50",
      textColor: "text-mint-700",
      key: "profit",
    },
    {
      label: "患者易懂性",
      value: score.clarity,
      icon: <Eye className="w-4 h-4" />,
      feedback: score.feedback.clarity,
      color: "from-dental-400 to-blue-500",
      bgColor: "bg-dental-50",
      textColor: "text-dental-700",
      key: "clarity",
    },
    {
      label: "医生可执行性",
      value: score.executability,
      icon: <Stethoscope className="w-4 h-4" />,
      feedback: score.feedback.executability,
      color: "from-amber-400 to-orange-500",
      bgColor: "bg-amber-50",
      textColor: "text-amber-700",
      key: "executability",
    },
    {
      label: "承诺清晰度",
      value: score.commitment,
      icon: <ShieldCheck className="w-4 h-4" />,
      feedback: score.feedback.commitment,
      color: "from-violet-400 to-purple-500",
      bgColor: "bg-violet-50",
      textColor: "text-violet-700",
      key: "commitment",
    },
  ];

  const lowestDim = dimensions.find((d) => d.label === score.topPriorityLabel);

  return (
    <div className="bg-white rounded-2xl card-shadow overflow-hidden animate-fade-in">
      <div
        className={`p-6 ${
          passed
            ? "bg-gradient-to-r from-mint-500 to-dental-500"
            : "bg-gradient-to-r from-amber-500 to-orange-500"
        } text-white`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90">综合评分</p>
            <p className="font-display text-5xl font-bold mt-1">
              {score.total}
              <span className="text-lg font-normal opacity-75 ml-1">/ 100</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm opacity-90">通关分数</p>
            <p className="font-display text-2xl font-bold mt-1">{passScore}</p>
          </div>
        </div>
        <div className="mt-4">
          {passed ? (
            <p className="text-sm font-medium bg-white/20 rounded-full px-4 py-1.5 inline-flex items-center gap-2">
              🎉 恭喜通关！方案设计得很不错
            </p>
          ) : (
            <p className="text-sm font-medium bg-white/20 rounded-full px-4 py-1.5 inline-flex items-center gap-2">
              💡 还差 {passScore - score.total} 分通关，先从最薄弱项开始改进
            </p>
          )}
        </div>
      </div>

      {trainingGoal !== "none" && score.goalCoaching && (
        <GoalCoachingCard coaching={score.goalCoaching} />
      )}

      {(!trainingGoal || trainingGoal === "none") && lowestDim && !passed && (
        <div className="mx-6 mt-6 p-4 rounded-xl bg-gradient-to-r from-red-50 to-amber-50 border border-red-200">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center flex-shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-red-800 mb-1">
                最该先改的：{score.topPriorityLabel}（{lowestDim.value}分）
              </p>
              <p className="text-sm text-red-700 leading-relaxed">
                这一项是当前方案的最大短板，优先改进它能最快提升总分
              </p>
            </div>
          </div>
        </div>
      )}

      {score.suggestions.length > 0 && (
        <div className="mx-6 mt-4">
          <h4 className="font-bold text-slate-800 flex items-center gap-2 mb-3">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            调整建议（按优先级排序）
            {trainingGoal !== "none" && (
              <span className="text-xs font-normal text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full ml-1">
                🎯 目标维度优先
              </span>
            )}
          </h4>
          <div className="space-y-3">
            {score.suggestions
              .slice()
              .sort((a, b) => {
                if (trainingGoal !== "none") {
                  const aGoal = a.dimension === trainingGoal ? 0 : 1;
                  const bGoal = b.dimension === trainingGoal ? 0 : 1;
                  if (aGoal !== bGoal) return aGoal - bGoal;
                }
                const pOrder = { high: 0, medium: 1, low: 2 } as const;
                if (pOrder[a.priority] !== pOrder[b.priority])
                  return pOrder[a.priority] - pOrder[b.priority];
                return b.expectedGain - a.expectedGain;
              })
              .map((s) => {
                const pc = priorityConfig[s.priority];
                const isGoalDim = trainingGoal !== "none" && s.dimension === trainingGoal;
                return (
                  <div
                    key={s.id}
                    className={`p-4 rounded-xl border ${
                      isGoalDim
                        ? "ring-2 ring-violet-400 ring-offset-1 border-violet-200 bg-violet-50/60"
                        : pc.color
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full text-white font-medium ${pc.badgeColor}`}
                          >
                            {pc.label}
                          </span>
                          {isGoalDim && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500 text-white font-medium flex items-center gap-0.5">
                              <Target className="w-3 h-3" />
                              目标项
                            </span>
                          )}
                          <span className="text-xs opacity-70">预计提升约 +{s.expectedGain}分</span>
                        </div>
                      <p className="font-bold mb-1">{s.title}</p>
                      <p className="text-sm opacity-80 mb-1">{s.description}</p>
                      <p className="text-sm font-medium flex items-center gap-1">
                        <ArrowRight className="w-3.5 h-3.5" />
                        {s.action}
                      </p>
                    </div>
                    {onApplySuggestion && (
                      <button
                        onClick={() => onApplySuggestion(s)}
                        className="px-3 py-1.5 rounded-lg bg-white/50 hover:bg-white/80 text-xs font-medium transition-colors whitespace-nowrap flex-shrink-0"
                      >
                        参考调整
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{
                    fill: "#64748b",
                    fontSize: 12,
                  }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  axisLine={false}
                />
                <Radar
                  name="得分"
                  dataKey="value"
                  stroke={passed ? "#10b981" : "#f59e0b"}
                  fill={passed ? "#10b981" : "#f59e0b"}
                  fillOpacity={0.35}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            {dimensions.map((dim, idx) => (
              <div
                key={idx}
                className={`rounded-xl p-4 ${dim.bgColor} border border-slate-100 ${
                  dim.label === score.topPriorityLabel && !passed
                    ? "ring-2 ring-red-400 ring-offset-1"
                    : ""
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className={`flex items-center gap-2 ${dim.textColor}`}>
                    {dim.icon}
                    <span className="font-medium text-sm">{dim.label}</span>
                    {dim.label === score.topPriorityLabel && !passed && (
                      <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded">
                        最薄弱
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-display text-xl font-bold ${dim.textColor}`}
                  >
                    {dim.value}
                  </span>
                </div>
                <div className="h-2 bg-white rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full bg-gradient-to-r ${dim.color} rounded-full transition-all duration-700`}
                    style={{ width: `${dim.value}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {dim.feedback}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const VERDICT_STYLES: Record<GoalCoaching["verdict"], { bg: string; border: string; icon: string; badge: string; badgeText: string }> = {
  excellent: { bg: "bg-gradient-to-r from-mint-50 to-emerald-50", border: "border-mint-300", icon: "text-mint-600", badge: "bg-mint-500", badgeText: "优秀" },
  good: { bg: "bg-gradient-to-r from-dental-50 to-blue-50", border: "border-dental-300", icon: "text-dental-600", badge: "bg-dental-500", badgeText: "良好" },
  needs_work: { bg: "bg-gradient-to-r from-amber-50 to-orange-50", border: "border-amber-300", icon: "text-amber-600", badge: "bg-amber-500", badgeText: "需加强" },
  weak: { bg: "bg-gradient-to-r from-red-50 to-rose-50", border: "border-red-300", icon: "text-red-600", badge: "bg-red-500", badgeText: "薄弱" },
};

const STATUS_STYLES: Record<GoalCoaching["status"], { bg: string; text: string; icon: React.ReactNode }> = {
  maintain: { bg: "bg-mint-100", text: "text-mint-700", icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  tweak: { bg: "bg-dental-100", text: "text-dental-700", icon: <Settings className="w-3.5 h-3.5" /> },
  redesign: { bg: "bg-rose-100", text: "text-rose-700", icon: <RefreshCw className="w-3.5 h-3.5" /> },
};

function GoalCoachingCard({ coaching }: { coaching: GoalCoaching }) {
  const style = VERDICT_STYLES[coaching.verdict];
  const statusStyle = STATUS_STYLES[coaching.status];
  const goalLabels: Record<string, string> = {
    profit: "利润合理性",
    clarity: "患者易懂性",
    executability: "医生可执行性",
    commitment: "承诺清晰度",
  };

  return (
    <div className={`mx-6 mt-6 rounded-2xl border-2 ${style.border} ${style.bg} overflow-hidden`}>
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${style.badge} text-white flex items-center justify-center`}>
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-slate-800 text-sm">
                  🎯 {goalLabels[coaching.goal]} 专项点评
                </p>
                <span className={`text-xs px-2 py-0.5 rounded-full text-white font-bold ${style.badge}`}>
                  {coaching.verdictLabel}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${statusStyle.bg} ${statusStyle.text}`}>
                  {statusStyle.icon}
                  {coaching.statusLabel}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                目标维度得分：<span className="font-bold text-lg ml-1">{coaching.score}</span> 分
              </p>
            </div>
          </div>
          <Award className={`w-8 h-8 ${style.icon} opacity-40`} />
        </div>

        <div className="p-3 rounded-xl bg-white/60 border border-white/80">
          <p className="text-sm text-slate-800 leading-relaxed font-medium">
            {coaching.summary}
          </p>
        </div>

        {coaching.strengths.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-mint-700 flex items-center gap-1">
              <ThumbsUp className="w-3.5 h-3.5" />
              做得好的地方
            </p>
            <div className="space-y-1">
              {coaching.strengths.map((s, i) => (
                <div key={i} className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-mint-400 mt-1.5 flex-shrink-0" />
                  <p className="text-xs text-mint-700 leading-relaxed">{s}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {coaching.status !== "maintain" && coaching.rootCause && (
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-amber-800 mb-0.5">需要改进</p>
              <p className="text-xs text-amber-700 leading-relaxed">{coaching.rootCause}</p>
            </div>
          </div>
        )}

        {coaching.nextStep && (
          <div className="flex items-start gap-2.5">
            <ChevronRight className="w-4 h-4 text-dental-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-dental-800 mb-0.5">
                {coaching.status === "maintain" ? "进阶挑战" : coaching.status === "tweak" ? "下一步调整" : "重做方向"}
              </p>
              <p className="text-xs text-dental-700 leading-relaxed">{coaching.nextStep}</p>
            </div>
          </div>
        )}

        {coaching.practiceTip && (
          <div className="flex items-start gap-2.5 pt-2 border-t border-slate-200/60">
            <BookOpen className="w-4 h-4 text-violet-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-violet-800 mb-0.5">教练心得</p>
              <p className="text-xs text-violet-600 leading-relaxed">{coaching.practiceTip}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
