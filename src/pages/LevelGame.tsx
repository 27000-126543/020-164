import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  MapPin,
  Calendar,
  DollarSign,
  Users,
  Clock,
  UserCircle,
  AlertTriangle,
  Minus,
  Plus,
  X,
  Package as PackageIcon,
  Gift,
  RefreshCw,
  Send,
  CheckCircle2,
  FileText,
  Trophy,
  GripVertical,
  Package,
  Box,
  Layers,
  Target,
  TrendingUp,
  Award,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { getLevelById } from "@/data/levels";
import { items, getItemById, categoryLabels, categoryColors } from "@/data/items";
import { useGameStore } from "@/store/gameStore";
import { calculateScore } from "@/utils/scoring";
import ScorePanel from "@/components/ScorePanel";
import HistoryPanel from "@/components/HistoryPanel";
import TrainingRecordPanel from "@/components/TrainingRecordPanel";
import type { PlayerAttempt, AdjustmentSuggestion, TrainingGoal } from "@/types";
import { TRAINING_GOAL_LABELS, TRAINING_GOAL_HINTS } from "@/types";

export default function LevelGame() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const level = id ? getLevelById(id) : undefined;

  const packageConfig = useGameStore((s) => s.packageConfig);
  const lastScore = useGameStore((s) => s.lastScore);
  const drafts = useGameStore((s) => s.drafts);
  const currentLevelId = useGameStore((s) => s.currentLevelId);
  const trainingGoal = useGameStore((s) => s.trainingGoal);
  const goalBestRecords = useGameStore((s) => s.goalBestRecords);
  const setTrainingGoal = useGameStore((s) => s.setTrainingGoal);
  const getGoalBest = useGameStore((s) => s.getGoalBest);
  const addItem = useGameStore((s) => s.addItem);
  const removeItem = useGameStore((s) => s.removeItem);
  const setItemQuantity = useGameStore((s) => s.setItemQuantity);
  const setOriginalPrice = useGameStore((s) => s.setOriginalPrice);
  const setActivityPrice = useGameStore((s) => s.setActivityPrice);
  const toggleGift = useGameStore((s) => s.toggleGift);
  const setFollowUpCount = useGameStore((s) => s.setFollowUpCount);
  const setLastScore = useGameStore((s) => s.setLastScore);
  const resetPackage = useGameStore((s) => s.resetPackage);
  const saveAttempt = useGameStore((s) => s.saveAttempt);
  const markLevelCompleted = useGameStore((s) => s.markLevelCompleted);
  const setCurrentLevel = useGameStore((s) => s.setCurrentLevel);
  const loadPackage = useGameStore((s) => s.loadPackage);
  const getAttemptsForLevel = useGameStore((s) => s.getAttemptsForLevel);

  useEffect(() => {
    if (id && id !== currentLevelId) {
      setCurrentLevel(id);
    }
  }, [id, currentLevelId, setCurrentLevel]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const [showScore, setShowScore] = useState(false);
  const [playerName] = useState(() => {
    const saved = localStorage.getItem("dental-player-name");
    return saved || "学员";
  });

  if (!level) {
    return (
      <div className="container p-8 text-center">
        <p className="text-slate-500">关卡不存在</p>
      </div>
    );
  }

  const availableItems = items.filter((item) =>
    level.availableItemIds.includes(item.id)
  );

  const totalCost = packageConfig.items.reduce((sum, pi) => {
    const item = getItemById(pi.itemId);
    return sum + (item ? item.cost * pi.quantity : 0);
  }, 0);
  const totalSuggested = packageConfig.items.reduce((sum, pi) => {
    const item = getItemById(pi.itemId);
    return sum + (item ? item.suggestedPrice * pi.quantity : 0);
  }, 0);
  const totalDuration = packageConfig.items.reduce((sum, pi) => {
    const item = getItemById(pi.itemId);
    return sum + (item ? item.durationMin * pi.quantity : 0);
  }, 0);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = packageConfig.items.findIndex(
        (i) => i.itemId === active.id
      );
      const newIndex = packageConfig.items.findIndex(
        (i) => i.itemId === over.id
      );
      if (oldIndex >= 0 && newIndex >= 0) {
        const newItems = arrayMove(packageConfig.items, oldIndex, newIndex);
        useGameStore.setState({
          packageConfig: { ...packageConfig, items: newItems },
        });
      }
    }
  };

  const handleSubmit = () => {
    if (packageConfig.items.length === 0) return;
    const score = calculateScore(level, packageConfig, trainingGoal);
    setLastScore(score);
    setShowScore(true);

    const attempt: PlayerAttempt = {
      id: `attempt-${Date.now()}`,
      levelId: level.id,
      playerName,
      packageConfig: { ...packageConfig },
      score,
      createdAt: Date.now(),
      trainingGoal,
    };
    saveAttempt(attempt);

    if (score.total >= level.passScore) {
      markLevelCompleted(level.id);
    }
  };

  const handleApplySuggestion = (suggestion: AdjustmentSuggestion) => {
    if (!level) return;
    const cfg = { ...packageConfig, items: [...packageConfig.items], gifts: [...packageConfig.gifts] };

    switch (suggestion.dimension) {
      case "profit":
        if (cfg.activityPrice < level.idealPriceRange.min) {
          cfg.activityPrice = Math.round((level.idealPriceRange.min + level.idealPriceRange.max) / 2);
        } else if (cfg.activityPrice > level.idealPriceRange.max) {
          cfg.activityPrice = level.idealPriceRange.max;
        }
        if (cfg.originalPrice <= cfg.activityPrice) {
          cfg.originalPrice = Math.round(cfg.activityPrice * 2.3);
        }
        break;
      case "clarity":
        const totalQty = cfg.items.reduce((s, i) => s + i.quantity, 0);
        if (totalQty > 3 && cfg.items.length > 2) {
          cfg.items = cfg.items.slice(0, 2);
        }
        if (cfg.originalPrice <= cfg.activityPrice) {
          cfg.originalPrice = Math.round(cfg.activityPrice * 2.2);
        }
        if (cfg.gifts.length === 0 && level.availableGifts.length > 0) {
          cfg.gifts = [level.availableGifts[0]];
        }
        break;
      case "executability":
        if (cfg.followUpCount === 0) {
          cfg.followUpCount = 2;
        } else if (cfg.followUpCount > 4) {
          cfg.followUpCount = 2;
        }
        break;
      case "commitment":
        const totalSuggested = cfg.items.reduce((sum, pi) => {
          const item = getItemById(pi.itemId);
          return sum + (item ? item.suggestedPrice * pi.quantity : 0);
        }, 0);
        if (cfg.originalPrice < totalSuggested) {
          cfg.originalPrice = Math.round(totalSuggested * 1.15);
        }
        break;
    }
    loadPackage(cfg);
    setShowScore(false);
  };

  const passed = lastScore && lastScore.total >= level.passScore;
  const currentDraft = level ? drafts[level.id] : undefined;
  const levelAttempts = level ? getAttemptsForLevel(level.id) : [];

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-gradient-to-r from-dental-600 via-dental-500 to-mint-500 text-white">
        <div className="container px-6 py-8 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/80 text-sm mb-1">
                第 {parseInt(level.id.replace("level-", ""))} 关 · 难度{" "}
                {"⭐".repeat(level.difficulty)}
              </p>
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                {level.title}
              </h1>
              <p className="text-white/90 max-w-2xl">{level.description}</p>
            </div>
            <button
              onClick={() => {
                resetPackage(level);
                setShowScore(false);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              重置方案
            </button>
          </div>

          {/* Training Goal Selector */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-sm p-4">
            <div className="flex items-start justify-between flex-wrap gap-3 mb-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-white/90" />
                <p className="text-sm font-medium text-white">本次训练目标</p>
              </div>
              {trainingGoal !== "none" && (
                <div className="flex items-center gap-2 text-xs text-white/90 bg-amber-400/20 px-2.5 py-1 rounded-lg">
                  <Award className="w-3.5 h-3.5" />
                  <span>
                    本目标最佳：
                    <span className="font-bold ml-0.5">
                      {(getGoalBest(level.id, trainingGoal)?.bestScore ?? 0)}分
                    </span>
                  </span>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {(
                [
                  "none",
                  "profit",
                  "clarity",
                  "executability",
                  "commitment",
                ] as TrainingGoal[]
              ).map((goal) => {
                const active = trainingGoal === goal;
                const best = getGoalBest(level.id, goal);
                return (
                  <button
                    key={goal}
                    onClick={() => setTrainingGoal(goal)}
                    className={`p-2.5 rounded-xl text-left transition-all border-2 ${
                      active
                        ? "bg-white border-white text-dental-700 shadow-lg scale-[1.02]"
                        : "bg-white/5 border-white/20 text-white/90 hover:bg-white/15 hover:border-white/30"
                    }`}
                  >
                    <p
                      className={`text-xs font-bold mb-0.5 ${
                        active ? "text-dental-700" : "text-white"
                      }`}
                    >
                      {TRAINING_GOAL_LABELS[goal]}
                    </p>
                    {goal !== "none" && (
                      <p
                        className={`text-[10px] ${
                          active ? "text-mint-600 font-bold" : "text-white/70"
                        }`}
                      >
                        最佳 {best?.bestScore ?? 0} 分
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
            {trainingGoal !== "none" && (
              <p className="mt-3 text-xs text-white/80 flex items-start gap-2">
                <TrendingUp className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                {TRAINING_GOAL_HINTS[trainingGoal]}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="container px-6 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left: Store Context */}
          <div className="xl:col-span-3 space-y-4">
            <ContextCard
              title="门店信息"
              items={[
                { icon: <MapPin className="w-4 h-4" />, label: level.storeContext.storeType },
                { icon: <MapPin className="w-4 h-4" />, label: level.storeContext.location },
                { icon: <Calendar className="w-4 h-4" />, label: level.storeContext.season },
              ]}
            />
            <ContextCard
              title="运营数据"
              items={[
                { icon: <DollarSign className="w-4 h-4" />, label: `月成本 ¥${(level.storeContext.monthlyCost / 10000).toFixed(1)}万` },
                { icon: <Users className="w-4 h-4" />, label: `${level.storeContext.doctorSchedule.totalDoctors}位医生在岗` },
                { icon: <Clock className="w-4 h-4" />, label: `每日${level.storeContext.doctorSchedule.availableSlotsPerDay}个号` },
              ]}
            />
            <ContextCard
              title="目标患者"
              items={[
                { icon: <UserCircle className="w-4 h-4" />, label: level.targetPatient.ageRange },
                { icon: <DollarSign className="w-4 h-4" />, label: level.targetPatient.incomeLevel },
              ]}
              extra={
                <div className="mt-3 space-y-2">
                  <p className="text-xs text-slate-500 font-medium">核心痛点：</p>
                  {level.targetPatient.painPoints.map((p, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-1.5 text-xs text-slate-600"
                    >
                      <AlertTriangle className="w-3 h-3 text-amber-500 flex-shrink-0 mt-0.5" />
                      {p}
                    </div>
                  ))}
                  <p className="text-xs text-slate-500 mt-3 font-medium">决策风格：</p>
                  <p className="text-xs text-slate-600">{level.targetPatient.decisionMakingStyle}</p>
                </div>
              }
            />
            <div className="p-4 rounded-xl bg-dental-50 border border-dental-100">
              <p className="text-xs font-medium text-dental-700 mb-2 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                理想价格区间
              </p>
              <p className="font-display text-xl font-bold text-dental-700">
                ¥{level.idealPriceRange.min} - ¥{level.idealPriceRange.max}
              </p>
              <p className="text-xs text-dental-600 mt-2">参考建议：</p>
              <ul className="mt-1 space-y-1">
                {level.idealPackageHint.map((hint, i) => (
                  <li key={i} className="text-xs text-dental-600 flex gap-1.5">
                    <span>•</span>
                    {hint}
                  </li>
                ))}
              </ul>
            </div>

            <ContextCard
              title="可用耗材"
              items={level.storeContext.availableConsumables.map((c) => ({
                icon: <Layers className="w-4 h-4" />,
                label: c,
              }))}
            />

            <div className="bg-white rounded-2xl card-shadow p-5">
              <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                <Box className="w-4 h-4 text-amber-500" />
                库存情况
              </h4>
              <div className="space-y-2">
                {Object.entries(level.storeContext.inventory).map(([name, qty]) => (
                  <div key={name} className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">{name}</span>
                    <span className={`text-sm font-medium ${
                      qty < 30 ? "text-rose-600" : qty < 60 ? "text-amber-600" : "text-mint-600"
                    }`}>
                      {qty} 份
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Center: Item Pool + Package */}
          <div className="xl:col-span-6 space-y-6">
            <div className="bg-white rounded-2xl card-shadow p-6">
              <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                <PackageIcon className="w-5 h-5 text-dental-600" />
                项目池（拖拽添加到套餐）
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {availableItems.map((item) => {
                  const inPackage = packageConfig.items.some(
                    (pi) => pi.itemId === item.id
                  );
                  return (
                    <button
                      key={item.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("itemId", item.id);
                      }}
                      onClick={() => addItem(item.id)}
                      className={`text-left p-3 rounded-xl border-2 transition-all ${
                        inPackage
                          ? "border-mint-400 bg-mint-50"
                          : "border-slate-200 hover:border-dental-300 hover:bg-dental-50/50 cursor-grab active:cursor-grabbing"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full border ${categoryColors[item.category]}`}
                        >
                          {categoryLabels[item.category]}
                        </span>
                        {inPackage && (
                          <CheckCircle2 className="w-4 h-4 text-mint-600" />
                        )}
                      </div>
                      <p className="font-medium text-slate-800 text-sm mb-1">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500 line-clamp-1 mb-2">
                        {item.description}
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">
                          成本 ¥{item.cost}
                        </span>
                        <span className="font-medium text-slate-700">
                          建议 ¥{item.suggestedPrice}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl card-shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                  <PackageIcon className="w-5 h-5 text-mint-600" />
                  套餐内容
                </h3>
                {packageConfig.items.length > 0 && (
                  <div className="text-sm text-slate-500">
                    约 {totalDuration} 分钟
                  </div>
                )}
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const itemId = e.dataTransfer.getData("itemId");
                  if (itemId) addItem(itemId);
                }}
                className={`min-h-[200px] rounded-xl border-2 border-dashed transition-colors ${
                  packageConfig.items.length === 0
                    ? "border-slate-200 bg-slate-50/50 flex items-center justify-center"
                    : "border-dental-200 bg-dental-50/20 p-3"
                }`}
              >
                {packageConfig.items.length === 0 ? (
                  <div className="text-center text-slate-400 py-8">
                    <PackageIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">从上方项目池拖拽或点击添加项目</p>
                  </div>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={packageConfig.items.map((i) => i.itemId)}
                      strategy={rectSortingStrategy}
                    >
                      <div className="space-y-2">
                        {packageConfig.items.map((pi) => {
                          const item = getItemById(pi.itemId);
                          if (!item) return null;
                          return (
                            <SortableItem
                              key={pi.itemId}
                              id={pi.itemId}
                              name={item.name}
                              category={item.category}
                              cost={item.cost * pi.quantity}
                              price={item.suggestedPrice * pi.quantity}
                              quantity={pi.quantity}
                              onRemove={() => removeItem(pi.itemId)}
                              onQuantityChange={(q) =>
                                setItemQuantity(pi.itemId, q)
                              }
                            />
                          );
                        })}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </div>

              {packageConfig.items.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-500">总成本：</span>
                    <span className="font-medium text-slate-700">
                      ¥{totalCost}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">建议售价合计：</span>
                    <span className="font-medium text-slate-700">
                      ¥{totalSuggested}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Pricing Config */}
          <div className="xl:col-span-3 space-y-4">
            <div className="bg-white rounded-2xl card-shadow p-6">
              <h3 className="font-bold text-slate-800 text-lg mb-4">定价设置</h3>

              <div className="space-y-4">
                <PriceInput
                  label="套餐原价"
                  value={packageConfig.originalPrice}
                  onChange={setOriginalPrice}
                  hint="建议不低于各项目建议售价之和"
                />
                <PriceInput
                  label="活动价格"
                  value={packageConfig.activityPrice}
                  onChange={setActivityPrice}
                  hint={`建议区间：¥${level.idealPriceRange.min} - ¥${level.idealPriceRange.max}`}
                  highlight
                />
                {packageConfig.originalPrice > 0 && (
                  <div className="p-3 rounded-lg bg-mint-50 border border-mint-100">
                    <div className="flex justify-between text-sm">
                      <span className="text-mint-700">优惠力度</span>
                      <span className="font-bold text-mint-700">
                        {(
                          (1 -
                            packageConfig.activityPrice /
                              packageConfig.originalPrice) *
                          10
                        ).toFixed(1)}
                        折
                      </span>
                    </div>
                    {totalCost > 0 && packageConfig.activityPrice > 0 && (
                      <div className="flex justify-between text-sm mt-1">
                        <span className="text-mint-700">预计毛利</span>
                        <span
                          className={`font-bold ${
                            packageConfig.activityPrice >= totalCost
                              ? "text-mint-700"
                              : "text-red-600"
                          }`}
                        >
                          ¥{packageConfig.activityPrice - totalCost}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl card-shadow p-6">
              <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                <Gift className="w-5 h-5 text-pink-500" />
                赠品设置
              </h3>
              <div className="space-y-2">
                {level.availableGifts.map((gift) => {
                  const checked = packageConfig.gifts.includes(gift);
                  return (
                    <label
                      key={gift}
                      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors border-2 ${
                        checked
                          ? "border-pink-300 bg-pink-50"
                          : "border-slate-100 hover:border-slate-200 bg-white"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleGift(gift)}
                        className="w-4 h-4 text-pink-600 rounded"
                      />
                      <span className="text-sm text-slate-700">{gift}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl card-shadow p-6">
              <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-violet-500" />
                复诊次数
              </h3>
              <div className="flex items-center justify-between">
                <button
                  onClick={() =>
                    setFollowUpCount(packageConfig.followUpCount - 1)
                  }
                  disabled={packageConfig.followUpCount <= 0}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 flex items-center justify-center text-slate-600 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="text-center">
                  <span className="font-display text-4xl font-bold text-violet-600">
                    {packageConfig.followUpCount}
                  </span>
                  <p className="text-xs text-slate-500 mt-1">次</p>
                </div>
                <button
                  onClick={() =>
                    setFollowUpCount(packageConfig.followUpCount + 1)
                  }
                  disabled={packageConfig.followUpCount >= 10}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 flex items-center justify-center text-slate-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-4 text-center">
                合理的复诊设计可以提高转化率
              </p>
            </div>

            <button
              onClick={handleSubmit}
              disabled={packageConfig.items.length === 0}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-dental-500 to-mint-500 text-white font-bold text-lg shadow-lg shadow-dental-200 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" />
              提交方案获取评分
            </button>
          </div>
        </div>

        {/* History Panel */}
        {level && (
          <div className="mt-8">
            <HistoryPanel
              levelId={level.id}
              draft={currentDraft}
            />
          </div>
        )}

        {/* Training Record */}
        {level && (
          <div className="mt-6">
            <TrainingRecordPanel levelId={level.id} />
          </div>
        )}

        {/* Score Panel */}
        {showScore && lastScore && (
          <div className="mt-8 space-y-6">
            <ScorePanel
              score={lastScore}
              passScore={level.passScore}
              onApplySuggestion={handleApplySuggestion}
              trainingGoal={trainingGoal}
            />

            <div className="flex flex-wrap gap-4 justify-center">
              <button
                onClick={() => setShowScore(false)}
                className="px-6 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
              >
                继续调整方案
              </button>
              {passed && (
                <>
                  <button
                    onClick={() => navigate(`/review/${level.id}`)}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
                  >
                    <FileText className="w-5 h-5" />
                    查看案例复盘
                  </button>
                  <button
                    onClick={() => navigate(`/leaderboard/${level.id}`)}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
                  >
                    <Trophy className="w-5 h-5" />
                    查看排行榜
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ContextCard({
  title,
  items,
  extra,
}: {
  title: string;
  items: { icon: React.ReactNode; label: string }[];
  extra?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl card-shadow p-5">
      <h4 className="font-bold text-slate-800 mb-3">{title}</h4>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2.5 text-sm text-slate-600">
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
              {item.icon}
            </div>
            <span className="text-sm">{item.label}</span>
          </div>
        ))}
      </div>
      {extra}
    </div>
  );
}

function PriceInput({
  label,
  value,
  onChange,
  hint,
  highlight,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        {label}
      </label>
      <div
        className={`relative rounded-xl border-2 overflow-hidden transition-colors ${
          highlight
            ? "border-mint-300 bg-mint-50/50 focus-within:border-mint-400"
            : "border-slate-200 focus-within:border-dental-400"
        }`}
      >
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">
          ¥
        </span>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value) || 0)}
          className="w-full pl-10 pr-4 py-3 bg-transparent text-lg font-bold text-slate-800 outline-none"
        />
      </div>
      {hint && <p className="text-xs text-slate-400 mt-1.5">{hint}</p>}
    </div>
  );
}

function SortableItem({
  id,
  name,
  category,
  cost,
  price,
  quantity,
  onRemove,
  onQuantityChange,
}: {
  id: string;
  name: string;
  category: string;
  cost: number;
  price: number;
  quantity: number;
  onRemove: () => void;
  onQuantityChange: (q: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm border border-slate-100"
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-500 p-1"
      >
        <GripVertical className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`text-xs px-2 py-0.5 rounded-full border ${categoryColors[category]}`}
          >
            {categoryLabels[category]}
          </span>
        </div>
        <p className="font-medium text-slate-800 text-sm truncate">{name}</p>
        <p className="text-xs text-slate-500">
          成本 ¥{cost} · 建议 ¥{price}
        </p>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onQuantityChange(quantity - 1)}
          disabled={quantity <= 1}
          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 flex items-center justify-center"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="w-8 text-center font-bold text-slate-700">{quantity}</span>
        <button
          onClick={() => onQuantityChange(quantity + 1)}
          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
      <button
        onClick={onRemove}
        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
