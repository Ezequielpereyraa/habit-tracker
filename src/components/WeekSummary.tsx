import React from "react";
import type { User, WeekState } from "../types/models";

interface Props {
  week: WeekState;
}

const USER_DISPLAY: Array<{ id: User; label: string; bg: string }> = [
  { id: "joaquin", label: "🦊 Joaquín", bg: "bg-indigo-50 dark:bg-indigo-500/20" },
  { id: "tomas", label: "🐻 Tomás", bg: "bg-pink-50 dark:bg-pink-500/20" },
  { id: "luciana", label: "🦋 Luciana", bg: "bg-violet-50 dark:bg-violet-500/20" },
];

export const WeekSummary: React.FC<Props> = ({ week }) => (
  <div className="space-y-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
    <h3 className="text-base font-bold text-slate-900 dark:text-white">
      Resumen semanal
    </h3>
    <div className="grid grid-cols-3 gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
      {USER_DISPLAY.map(({ id, label, bg }) => (
        <div key={id} className={`rounded-xl px-3 py-2 ${bg}`}>
          {label}: <b>{week.users[id]?.weekPoints ?? 0}</b> pts
        </div>
      ))}
    </div>
  </div>
);
