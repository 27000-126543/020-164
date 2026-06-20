import { useNavigate } from "react-router-dom";
import { BookOpen, Target, Award, Lightbulb, Sparkles } from "lucide-react";
import { levels } from "@/data/levels";
import LevelCard from "@/components/LevelCard";
import TrainingRecordPanel from "@/components/TrainingRecordPanel";
import { useGameStore } from "@/store/gameStore";

export default function Home() {
  const navigate = useNavigate();
  const completedLevels = useGameStore((s) => s.completedLevels);
  const attempts = useGameStore((s) => s.attempts);

  return (
    <div className="min-h-screen pb-20">
      <section className="relative overflow-hidden py-16 px-6">
        <div className="absolute inset-0 bg-gradient-to-br from-dental-50 via-white to-mint-50" />
        <div className="absolute top-10 right-10 w-64 h-64 bg-dental-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-10 w-72 h-72 bg-mint-200/30 rounded-full blur-3xl" />

        <div className="container relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur border border-dental-100 text-dental-700 text-sm font-medium mb-6 animate-fade-in">
              <Sparkles className="w-4 h-4" />
              口腔营销培训必备工具
            </div>

            <h1 className="font-display text-5xl md:text-6xl font-bold leading-tight mb-6 animate-slide-up">
              <span className="gradient-text">套餐定价</span>
              <br />
              其实没那么难
            </h1>

            <p className="text-lg text-slate-600 mb-8 leading-relaxed animate-slide-up" style={{ animationDelay: "0.1s" }}>
              把真实诊所里的价格判断变成轻量化关卡。模拟社区店、商圈店、儿童齿科、高端门诊四种场景，
              从项目池拖拽组合套餐，设置原价、活动价、赠品和复诊次数，获取四维评分和专业话术指导。
            </p>

            <div className="flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <StatCard
                icon={<BookOpen className="w-5 h-5" />}
                value={levels.length.toString()}
                label="实战关卡"
                color="bg-dental-500"
              />
              <StatCard
                icon={<Target className="w-5 h-5" />}
                value="4"
                label="评分维度"
                color="bg-mint-500"
              />
              <StatCard
                icon={<Award className="w-5 h-5" />}
                value={completedLevels.length.toString()}
                label="已通关"
                color="bg-amber-500"
              />
              <StatCard
                icon={<Lightbulb className="w-5 h-5" />}
                value={attempts.length.toString()}
                label="练习次数"
                color="bg-violet-500"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container px-6">
        <div className="mb-8">
          <h2 className="font-display text-2xl font-bold text-slate-800 mb-2">
            选择关卡开始练习
          </h2>
          <p className="text-slate-500 text-sm">
            每一关模拟真实门诊场景，根据门店背景和目标患者设计最合适的套餐
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-6">
          {levels.map((level, idx) => (
            <div key={level.id} style={{ animationDelay: `${idx * 0.1}s` }}>
              <LevelCard
                level={level}
                onClick={() => navigate(`/level/${level.id}`)}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="container px-6 mt-10">
        <TrainingRecordPanel showLevelFilter />
      </section>

      <section className="container px-6 mt-10">
        <div className="bg-white rounded-2xl card-shadow p-8">
          <h2 className="font-display text-2xl font-bold text-slate-800 mb-6">
            🎮 游戏规则
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <RuleCard
              num="01"
              title="理解场景"
              desc="仔细阅读门店背景、成本结构、医生排班和目标患者画像"
            />
            <RuleCard
              num="02"
              title="组合套餐"
              desc="从项目池拖拽合适的项目，设置原价、活动价、赠品和复诊次数"
            />
            <RuleCard
              num="03"
              title="评分复盘"
              desc="提交后查看四维评分，学习优秀方案和常用销售话术"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
  color,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3 px-5 py-3 bg-white rounded-xl shadow-sm border border-slate-100">
      <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center text-white`}>
        {icon}
      </div>
      <div>
        <p className="font-display text-2xl font-bold text-slate-800">{value}</p>
        <p className="text-xs text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function RuleCard({
  num,
  title,
  desc,
}: {
  num: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="relative p-6 rounded-xl bg-gradient-to-br from-slate-50 to-white border border-slate-100">
      <div className="absolute top-4 right-4 font-display text-4xl font-bold text-slate-100">
        {num}
      </div>
      <h3 className="font-bold text-slate-800 text-lg mb-2">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
    </div>
  );
}
