import React from "react";
import { motion } from "framer-motion";
import clsx from "clsx";
import type { WeeklyGoal } from "../types/models";

interface DailyQuestCardProps {
  date: Date;
  completed: number;
  total: number;
  weekPoints: number;
  weeklyGoal: WeeklyGoal;
}

export const DailyQuestCard: React.FC<DailyQuestCardProps> = ({
  date,
  completed,
  total,
  weekPoints,
  weeklyGoal,
}) => {
  const weeklyTarget = Math.max(1, weeklyGoal.targetPoints);
  const dayIndex = (date.getDay() + 6) % 7;
  const weekdayNameRaw = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
  }).format(date);
  const weekdayName =
    weekdayNameRaw.charAt(0).toUpperCase() + weekdayNameRaw.slice(1);
  const dayNumber = date.getDate();
  const weeklyProgress = Math.min(weekPoints, weeklyTarget);
  const weeklyPercent = (weeklyProgress / weeklyTarget) * 100;
  const missingForReward = Math.max(0, weeklyTarget - weekPoints);
  const rewardUnlocked = weekPoints >= weeklyTarget;

  const milestones = [
    { target: 10, label: "Bronce", emoji: "🥉" },
    { target: 20, label: "Plata", emoji: "🥈" },
    { target: weeklyTarget, label: "Premio", emoji: "🏆" },
  ];

  return (
    <div className="space-y-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-100">
          📅 {weekdayName} {dayNumber}
        </span>
        <span className="rounded-full bg-fuchsia-100 px-3 py-1 text-sm font-semibold text-fuchsia-700 dark:bg-fuchsia-500/20 dark:text-fuchsia-100">
          Día {dayIndex + 1} de 7
        </span>
      </div>

      <div>
        <p className="text-base font-bold text-slate-900 dark:text-slate-100">
          Misión de hoy: completar {total} hábitos
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Avance actual: {completed}/{total}
        </p>
      </div>

      <div
        className={clsx(
          "rounded-xl border px-3 py-2",
          rewardUnlocked
            ? "border-emerald-300 bg-emerald-100/70 dark:border-emerald-300/30 dark:bg-emerald-500/20"
            : "border-amber-200 bg-amber-100/70 dark:border-amber-300/30 dark:bg-amber-500/20",
        )}
      >
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          🎁 Premio semanal: {weeklyGoal.rewardTitle}
        </p>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
          {rewardUnlocked
            ? "Desbloqueado. Objetivo semanal cumplido."
            : `${weeklyGoal.rewardHint} Te faltan ${missingForReward} pts.`}
        </p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500"
            initial={false}
            animate={{ width: `${weeklyPercent}%` }}
            transition={{ type: "spring", stiffness: 240, damping: 26 }}
          />
        </div>
        <p className="mt-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          Progreso semanal: {weekPoints}/{weeklyTarget} pts
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {milestones.map((milestone) => {
          const unlocked = weekPoints >= milestone.target;
          return (
            <motion.div
              key={milestone.label}
              initial={false}
              animate={{ scale: unlocked ? [1, 1.03, 1] : 1 }}
              transition={{ duration: 0.25 }}
              className={clsx(
                "rounded-xl px-2 py-2 text-center text-xs font-semibold",
                unlocked
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-100"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
              )}
            >
              <p>{milestone.emoji}</p>
              <p className="mt-1">{milestone.label}</p>
              <p className="text-[11px] font-medium">{milestone.target} pts</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
