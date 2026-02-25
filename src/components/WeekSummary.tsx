import React from "react";
import type { WeekState } from "../types/models";

interface Props {
  week: WeekState;
}

export const WeekSummary: React.FC<Props> = ({ week }) => (
  <div className="space-y-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
    <h3 className="text-base font-bold text-slate-900 dark:text-white">
      Resumen semanal
    </h3>
    <div className="grid grid-cols-2 gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
      <div className="rounded-xl bg-indigo-50 px-3 py-2 dark:bg-indigo-500/20">
        🦊 Joaquín: <b>{week.users.joaquin.weekPoints}</b> pts
      </div>
      <div className="rounded-xl bg-pink-50 px-3 py-2 dark:bg-pink-500/20">
        🐻 Tomás: <b>{week.users.tomas.weekPoints}</b> pts
      </div>
    </div>
  </div>
);
