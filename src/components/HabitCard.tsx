import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { Habit } from "../types/models";

export const CARD_THEMES = [
  {
    gradient: "from-violet-500 to-purple-600",
    iconBg: "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-200",
    ring: "ring-2 ring-violet-300 dark:ring-violet-500/40",
    completedCard: "bg-violet-50 border-violet-200 dark:bg-violet-500/10 dark:border-violet-500/30",
    successText: "text-violet-700 dark:text-violet-300",
  },
  {
    gradient: "from-sky-500 to-cyan-500",
    iconBg: "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-200",
    ring: "ring-2 ring-sky-300 dark:ring-sky-500/40",
    completedCard: "bg-sky-50 border-sky-200 dark:bg-sky-500/10 dark:border-sky-500/30",
    successText: "text-sky-700 dark:text-sky-300",
  },
  {
    gradient: "from-emerald-500 to-teal-500",
    iconBg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200",
    ring: "ring-2 ring-emerald-300 dark:ring-emerald-500/40",
    completedCard: "bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/30",
    successText: "text-emerald-700 dark:text-emerald-300",
  },
  {
    gradient: "from-orange-500 to-amber-500",
    iconBg: "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-200",
    ring: "ring-2 ring-orange-300 dark:ring-orange-500/40",
    completedCard: "bg-orange-50 border-orange-200 dark:bg-orange-500/10 dark:border-orange-500/30",
    successText: "text-orange-700 dark:text-orange-300",
  },
  {
    gradient: "from-pink-500 to-rose-500",
    iconBg: "bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-200",
    ring: "ring-2 ring-pink-300 dark:ring-pink-500/40",
    completedCard: "bg-pink-50 border-pink-200 dark:bg-pink-500/10 dark:border-pink-500/30",
    successText: "text-pink-700 dark:text-pink-300",
  },
  {
    gradient: "from-indigo-500 to-blue-600",
    iconBg: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200",
    ring: "ring-2 ring-indigo-300 dark:ring-indigo-500/40",
    completedCard: "bg-indigo-50 border-indigo-200 dark:bg-indigo-500/10 dark:border-indigo-500/30",
    successText: "text-indigo-700 dark:text-indigo-300",
  },
];

const BURST_PARTICLES = [
  { emoji: "⭐", left: "12%", delay: 0 },
  { emoji: "✨", left: "34%", delay: 0.07 },
  { emoji: "🌟", left: "56%", delay: 0.12 },
  { emoji: "💫", left: "78%", delay: 0.05 },
];

interface Props {
  habit: Habit;
  completed: boolean;
  onToggle: () => void;
  disabled: boolean;
  index: number;
}

export const HabitCard: React.FC<Props> = ({
  habit,
  completed,
  onToggle,
  disabled,
  index,
}) => {
  const [bursting, setBursting] = React.useState(false);
  const timeoutRef = React.useRef<number | null>(null);
  const theme = CARD_THEMES[index % CARD_THEMES.length];

  React.useEffect(
    () => () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    },
    [],
  );

  const handleToggle = () => {
    if (disabled) return;
    if (!completed) {
      setBursting(true);
      timeoutRef.current = window.setTimeout(() => setBursting(false), 900);
    }
    onToggle();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 24,
      }}
      className="relative"
    >
      {/* Star burst particles on complete */}
      <AnimatePresence>
        {bursting &&
          BURST_PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              className="pointer-events-none absolute z-10 select-none text-xl"
              style={{ left: p.left, top: "38%" }}
              initial={{ opacity: 1, y: 0, scale: 0.4 }}
              animate={{ opacity: 0, y: -55 - i * 6, scale: 1.5 }}
              transition={{ duration: 0.72, delay: p.delay, ease: "easeOut" }}
            >
              {p.emoji}
            </motion.span>
          ))}
      </AnimatePresence>

      {/* Card */}
      <motion.div
        animate={
          bursting
            ? { scale: [1, 1.06, 0.97, 1.01, 1] }
            : { scale: 1 }
        }
        transition={{ type: "spring", stiffness: 420, damping: 22 }}
        className={clsx(
          "overflow-hidden rounded-2xl border-2 p-4 transition-all duration-300",
          completed
            ? [theme.completedCard, theme.ring, "shadow-md"]
            : "border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900/70",
        )}
      >
        <div className="flex items-start gap-3">
          {/* Emoji badge — greyed + lock when pending */}
          <div className="relative shrink-0">
            <div
              className={clsx(
                "flex size-14 items-center justify-center rounded-2xl text-2xl transition-all duration-300",
                completed
                  ? theme.iconBg
                  : "bg-slate-100 grayscale dark:bg-slate-800",
              )}
            >
              {habit.emoji}
            </div>

            {/* Lock badge */}
            <AnimatePresence>
              {!completed && (
                <motion.span
                  key="lock"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 18 }}
                  className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full bg-white text-sm shadow dark:bg-slate-900"
                >
                  🔒
                </motion.span>
              )}
            </AnimatePresence>

            {/* Star badge on complete */}
            <AnimatePresence>
              {completed && (
                <motion.span
                  key="star"
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 18 }}
                  className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full bg-white text-sm shadow dark:bg-slate-900"
                >
                  ⭐
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Text */}
          <div className="min-w-0 flex-1">
            <p
              className={clsx(
                "break-words font-bold leading-snug transition-colors",
                completed
                  ? "text-slate-800 dark:text-slate-100"
                  : "text-slate-500 dark:text-slate-400",
              )}
            >
              {habit.name}
            </p>
            <p
              className={clsx(
                "mt-1 text-sm leading-snug transition-colors",
                completed
                  ? "text-slate-600 dark:text-slate-300"
                  : "text-slate-400 dark:text-slate-500",
              )}
            >
              {habit.guide ?? "Completá esta misión y sumá un punto."}
            </p>
          </div>
        </div>

        {/* Bottom action area */}
        <div className="mt-3">
          <AnimatePresence mode="wait">
            {completed ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-between"
              >
                <span
                  className={clsx(
                    "text-sm font-bold",
                    theme.successText,
                  )}
                >
                  ✅ ¡Misión cumplida!
                </span>
                <button
                  onClick={handleToggle}
                  className="text-xs text-slate-400 underline underline-offset-2 transition hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                >
                  Desmarcar
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="cta"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                whileTap={disabled ? undefined : { scale: 0.96 }}
                onClick={handleToggle}
                disabled={disabled}
                className={clsx(
                  "w-full rounded-xl px-4 py-3 text-base font-bold shadow-md transition",
                  disabled
                    ? "cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-300"
                    : `bg-gradient-to-r ${theme.gradient} text-white hover:brightness-105`,
                )}
              >
                ⚔️ ¡Cumplir misión!
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};
