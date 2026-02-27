import React from "react";
import { motion } from "framer-motion";
import type { Habit } from "../types/models";
import { CARD_THEMES } from "./card-theme";

interface Props {
  habit: Habit;
  index: number;
}

export const CompletedHabitRow: React.FC<Props> = ({ habit, index }) => {
  const theme = CARD_THEMES[index % CARD_THEMES.length];

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className="overflow-hidden"
    >
      <div
        className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${theme.completedCard}`}
      >
        <span className="text-lg">{habit.emoji}</span>
        <span
          className={`flex-1 text-sm font-medium line-through opacity-60 ${theme.successText}`}
        >
          {habit.name}
        </span>
        <span className="text-base">✅</span>
      </div>
    </motion.div>
  );
};
