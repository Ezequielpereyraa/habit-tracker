import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { Habit } from "../types/models";
import { CARD_THEMES } from "./card-theme";

const BURST_PARTICLES = [
  { emoji: "⭐", left: "12%", delay: 0 },
  { emoji: "✨", left: "34%", delay: 0.07 },
  { emoji: "🌟", left: "56%", delay: 0.12 },
  { emoji: "💫", left: "78%", delay: 0.05 },
];

interface Props {
  habit: Habit;
  status: "pending" | "completed" | "failed";
  onCompleteToggle: () => void;
  onFailToggle: () => void;
  disabled: boolean;
  index: number;
  isPriority?: boolean;
}

const HabitCard: React.FC<Props> = ({
  habit,
  status,
  onCompleteToggle,
  onFailToggle,
  disabled,
  index,
  isPriority = false,
}) => {
  const [bursting, setBursting] = React.useState(false);
  const timeoutRef = React.useRef<number | null>(null);
  const theme = CARD_THEMES[index % CARD_THEMES.length];

  const isCompleted = status === "completed";
  const isFailed = status === "failed";

  React.useEffect(
    () => () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    },
    [],
  );

  const handleComplete = () => {
    if (disabled) return;
    if (!isCompleted) {
      setBursting(true);
      timeoutRef.current = window.setTimeout(() => setBursting(false), 900);
    }
    onCompleteToggle();
  };

  const handleFail = () => {
    if (disabled) return;
    onFailToggle();
  };

  const statusBadge = isCompleted
    ? "✅ Completada"
    : isFailed
      ? "❌ Fallida"
      : "⏳ Pendiente";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="relative"
    >
      <AnimatePresence>
        {bursting &&
          BURST_PARTICLES.map((particle, particleIndex) => (
            <motion.span
              key={`${particle.emoji}-${particleIndex}`}
              className="pointer-events-none absolute z-10 select-none text-xl"
              style={{ left: particle.left, top: "38%" }}
              initial={{ opacity: 1, y: 0, scale: 0.4 }}
              animate={{ opacity: 0, y: -55 - particleIndex * 6, scale: 1.5 }}
              transition={{ duration: 0.72, delay: particle.delay, ease: "easeOut" }}
            >
              {particle.emoji}
            </motion.span>
          ))}
      </AnimatePresence>

      <motion.div
        animate={bursting ? { scale: [1, 1.05, 0.98, 1] } : { scale: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 22 }}
        className={clsx(
          "overflow-hidden rounded-2xl border-2 p-4 transition-all duration-300",
          isCompleted
            ? [theme.completedCard, theme.ring, "shadow-md"]
            : isFailed
              ? "border-red-300 bg-red-50 shadow-sm dark:border-red-400/40 dark:bg-red-500/10"
              : "border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900/70",
        )}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span
            className={clsx(
              "rounded-full px-2.5 py-1 text-xs font-bold",
              isCompleted
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-100"
                : isFailed
                  ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-100"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-200",
            )}
          >
            {statusBadge}
          </span>
          {isPriority && (
            <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-100">
              Próxima
            </span>
          )}
        </div>

        <div className="flex items-start gap-3">
          <div className="relative shrink-0">
            <div
              className={clsx(
                "flex size-14 items-center justify-center rounded-2xl text-2xl transition-all duration-300",
                isCompleted
                  ? theme.iconBg
                  : isFailed
                    ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-100"
                    : "bg-slate-100 dark:bg-slate-800",
              )}
            >
              {habit.emoji}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p
              className={clsx(
                "wrap-break-word font-bold leading-snug",
                isFailed ? "text-red-700 dark:text-red-100" : "text-slate-800 dark:text-slate-100",
              )}
            >
              {habit.name}
            </p>
            <p
              className={clsx(
                "mt-1 text-sm leading-snug",
                isFailed ? "text-red-600/90 dark:text-red-100/80" : "text-slate-600 dark:text-slate-300",
              )}
            >
              {habit.guide ?? "Completá esta misión y sumá un punto."}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <motion.button
            whileTap={disabled ? undefined : { scale: 0.97 }}
            onClick={handleFail}
            disabled={disabled}
            className={clsx(
              "rounded-xl px-3 py-2 text-sm font-bold transition",
              disabled
                ? "cursor-not-allowed border border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300"
                : isFailed
                  ? "border border-red-300 bg-white text-red-700 hover:bg-red-50 dark:border-red-400/40 dark:bg-red-500/20 dark:text-red-100 dark:hover:bg-red-500/30"
                  : "border border-red-300 bg-white text-red-700 hover:bg-red-50 dark:border-red-400/40 dark:bg-slate-900 dark:text-red-100 dark:hover:bg-red-500/20",
            )}
          >
            {isFailed ? "Quitar fallida" : "Marcar fallida"}
          </motion.button>

          <motion.button
            whileTap={disabled ? undefined : { scale: 0.97 }}
            onClick={handleComplete}
            disabled={disabled}
            className={clsx(
              "rounded-xl px-3 py-2 text-sm font-bold shadow-sm transition",
              disabled
                ? "cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-300"
                : isCompleted
                  ? "bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-100"
                  : `bg-linear-to-r ${theme.gradient} text-white hover:brightness-105`,
            )}
          >
            {isCompleted ? "Desmarcar" : "Completar"}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default HabitCard;
