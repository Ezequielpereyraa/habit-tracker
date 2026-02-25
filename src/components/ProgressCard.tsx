import React from "react";
import { animate, motion } from "framer-motion";

interface ProgressCardProps {
  completed: number;
  total: number;
  points: number;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  completed,
  total,
  points,
}) => {
  const [displayPoints, setDisplayPoints] = React.useState(points);
  const previousPointsRef = React.useRef(points);
  const percent = total === 0 ? 0 : (completed / total) * 100;
  const progressLabel =
    completed === total
      ? `🔥 Completaste ${completed} de ${total}`
      : `${completed}/${total} completadas`;

  React.useEffect(() => {
    const controls = animate(previousPointsRef.current, points, {
      duration: 0.35,
      ease: "easeOut",
      onUpdate: (value) => setDisplayPoints(Math.round(value)),
    });
    previousPointsRef.current = points;
    return () => controls.stop();
  }, [points]);

  return (
    <div className="space-y-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
      <div className="flex items-center justify-between gap-3">
        <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
          {progressLabel}
        </p>
        <p className="flex items-center gap-1 text-sm font-semibold text-amber-600 dark:text-amber-300">
          <span>⭐ Puntos de hoy:</span>
          <motion.span
            key={points}
            initial={{ scale: 0.85, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
          >
            {displayPoints}
          </motion.span>
        </p>
      </div>
      <div className="relative h-4 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500"
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={{ type: "spring", stiffness: 240, damping: 26 }}
        />
      </div>
    </div>
  );
};
