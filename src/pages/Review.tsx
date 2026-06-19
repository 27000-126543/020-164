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
} from "lucide-react";
import { getLevelById } from "@/data/levels";
import { levels } from "@/data/levels";

export default function Review() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const level = id ? getLevelById(id) : undefined;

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

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white">
        <div className="container px-6 py-8">
          <p className="text-white/80 text-sm mb-1">案例复盘</p>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            {level.title}
          </h1>
          <p className="text-white/90 max-w-2xl">
            通过正反案例对比和专业话术，学习为什么某些套餐组合更适合该场景
          </p>
        </div>
      </div>

      <div className="container px-6 py-8 space-y-8">
        {/* Good Case */}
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

        {/* Bad Case */}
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
        <div className={`w-7 h-7 rounded-full ${bubbleColor} text-white flex items-center justify-center`}>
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
