import React from "react";
import { useHabitStore } from "../store/habitStore";
import { WeekSummary } from "../components/WeekSummary";
import { WinnerBanner } from "../components/WinnerBanner";
import { getWeekKey } from "../lib/dates";

export const WeekSummaryPage: React.FC = () => {
  const { weeks } = useHabitStore();
  const weekKey = getWeekKey(new Date());
  const week = weeks[weekKey];

  if (!week) {
    return (
      <div className="rounded-2xl border border-black/5 bg-white p-4 text-center text-sm text-slate-600 shadow-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-300">
        No hay datos de esta semana todavía.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <WeekSummary week={week} />
      <WinnerBanner winner={week.winner} />
    </div>
  );
};
