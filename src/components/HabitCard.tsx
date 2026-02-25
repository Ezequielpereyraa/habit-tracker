import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { Habit } from "../types/models";

interface Props {
  habit: Habit;
  completed: boolean;
  onToggle: () => void;
  disabled: boolean;
}

export const HabitCard: React.FC<Props> = ({
  habit,
  completed,
  onToggle,
  disabled,
}) => {
  const [showPlusOne, setShowPlusOne] = React.useState(false);
  const timeoutRef = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  const handleToggle = () => {
    if (disabled) return;

    if (!completed) {
      setShowPlusOne(true);
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => setShowPlusOne(false), 600);
    }

    onToggle();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={
        completed
          ? { opacity: 1, y: 0, scale: [1, 1.02, 1] }
          : { opacity: 1, y: 0, scale: 1 }
      }
      transition={{ type: "spring", stiffness: 320, damping: 25 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      className={clsx(
        "flex flex-col gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm transition active:scale-[0.98]",
        "dark:border-white/10 dark:bg-slate-900/70",
        completed && "border-emerald-200 bg-emerald-50/80 dark:border-emerald-300/30",
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-2xl text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
          {habit.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <p className="break-words font-semibold leading-snug text-slate-800 dark:text-slate-100">
            {habit.name}
          </p>
          <p className="mt-1 text-sm leading-snug text-slate-600 dark:text-slate-300">
            {habit.guide ?? "Completá esta misión y sumá un punto."}
          </p>
          <p
            className={clsx(
              "mt-2 text-sm font-medium",
              completed ? "text-emerald-700 dark:text-emerald-300" : "text-slate-500",
            )}
          >
            {completed ? "Completado ✅ (tocá para desmarcar)" : "Pendiente"}
          </p>
        </div>
      </div>

      <div className="relative w-full">
        <button
          className={clsx(
            "w-full rounded-xl px-4 py-3 text-base font-semibold transition",
            disabled
              ? "cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-300"
              : completed
                ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-100"
                : "bg-gradient-to-r from-indigo-500 to-pink-500 text-white shadow hover:brightness-105",
          )}
          disabled={disabled}
          onClick={handleToggle}
        >
          {completed ? "Desmarcar" : "¡Hecho!"}
        </button>

        <AnimatePresence>
          {showPlusOne ? (
            <motion.span
              key="plus"
              className="pointer-events-none absolute -right-2 -top-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700"
              initial={{ opacity: 0, y: 6, scale: 0.85 }}
              animate={{ opacity: 1, y: -16, scale: 1 }}
              exit={{ opacity: 0, y: -26, scale: 0.9 }}
              transition={{ duration: 0.45 }}
            >
              +1
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
