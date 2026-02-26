import React from "react";
import { motion } from "framer-motion";

interface Props {
  total: number;
  completed: number;
}

export const QuestProgress: React.FC<Props> = ({ total, completed }) => {
  return (
    <div className="flex items-center justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => {
        const isDone = i < completed;
        const isCurrent = i === completed;

        if (isDone) {
          return (
            <div
              key={i}
              className="flex size-5 items-center justify-center rounded-full bg-emerald-400 text-[10px] font-bold text-white shadow-sm"
            >
              ✓
            </div>
          );
        }

        if (isCurrent) {
          return (
            <motion.div
              key={i}
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
            >
              <div className="size-3 rounded-full bg-indigo-200 ring-2 ring-indigo-400 ring-offset-2 dark:bg-indigo-400 dark:ring-indigo-300" />
            </motion.div>
          );
        }

        return (
          <div
            key={i}
            className="size-3 rounded-full bg-slate-200 dark:bg-slate-700"
          />
        );
      })}
    </div>
  );
};
