import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import type { ScoreResult } from "@/types";
import { TrendingUp, Eye, Stethoscope, ShieldCheck } from "lucide-react";

interface Props {
  score: ScoreResult;
  passScore: number;
}

export default function ScorePanel({ score, passScore }: Props) {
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
    },
    {
      label: "患者易懂性",
      value: score.clarity,
      icon: <Eye className="w-4 h-4" />,
      feedback: score.feedback.clarity,
      color: "from-dental-400 to-blue-500",
      bgColor: "bg-dental-50",
      textColor: "text-dental-700",
    },
    {
      label: "医生可执行性",
      value: score.executability,
      icon: <Stethoscope className="w-4 h-4" />,
      feedback: score.feedback.executability,
      color: "from-amber-400 to-orange-500",
      bgColor: "bg-amber-50",
      textColor: "text-amber-700",
    },
    {
      label: "承诺清晰度",
      value: score.commitment,
      icon: <ShieldCheck className="w-4 h-4" />,
      feedback: score.feedback.commitment,
      color: "from-violet-400 to-purple-500",
      bgColor: "bg-violet-50",
      textColor: "text-violet-700",
    },
  ];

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
              💡 还差 {passScore - score.total} 分通关，看看下方反馈调整一下
            </p>
          )}
        </div>
      </div>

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
                className="rounded-xl p-4 bg-slate-50 border border-slate-100"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className={`flex items-center gap-2 ${dim.textColor}`}>
                    {dim.icon}
                    <span className="font-medium text-sm">{dim.label}</span>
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
