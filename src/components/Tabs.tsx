import React from "react";
import { motion } from "framer-motion";
import clsx from "clsx";

const tabs = [
  { key: "tracker", label: "Hoy" },
  { key: "week", label: "Semana" },
  { key: "history", label: "Historial" },
];

interface TabsProps {
  active: string;
  onChange: (key: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ active, onChange }) => (
  <div className="flex gap-1 rounded-2xl bg-black/5 p-1 dark:bg-white/10">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          className={clsx(
            "relative flex-1 rounded-xl py-2 text-sm font-medium transition focus:outline-none",
            active === tab.key
              ? "text-indigo-700 dark:text-indigo-200"
              : "text-slate-600 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-white/10",
          )}
          onClick={() => onChange(tab.key)}
        >
          {active === tab.key && (
            <motion.div
              layoutId="tab-indicator"
              className="pointer-events-none absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-slate-800"
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
          )}
          <span className="relative z-10">{tab.label}</span>
        </button>
      ))}
  </div>
);
