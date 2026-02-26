import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useHabitStore } from "../store/habitStore";
import { HabitCard } from "../components/HabitCard";
import { ProgressCard } from "../components/ProgressCard";
import { Confetti } from "../components/Confetti";
import { DailyQuestCard } from "../components/DailyQuestCard";
import { QuestProgress } from "../components/QuestProgress";
import { CompletedHabitRow } from "../components/CompletedHabitRow";
import { getDayKey, getWeekKey } from "../lib/dates";

export const DailyTrackerPage: React.FC = () => {
  const { selectedUser, weeks, habits, weeklyGoal, completeHabit } = useHabitStore();
  const today = new Date();
  const weekKey = getWeekKey(today);
  const week = weeks[weekKey];
  const userWeek = selectedUser ? week?.users[selectedUser] : undefined;
  const dayKey = getDayKey(today);
  const dayRecord = userWeek?.days[dayKey] || {
    habits: {},
    points: 0,
    bonus: 0,
  };
  const weekPoints = userWeek?.weekPoints ?? 0;
  const [confettiState, setConfettiState] = useState<{
    burstKey: number;
    variant: "small" | "big";
  } | null>(null);
  const burstCounterRef = React.useRef(0);

  const userHabits = selectedUser
    ? habits.filter(
        (h) => !h.assignedUsers?.length || h.assignedUsers.includes(selectedUser),
      )
    : habits;
  const completedHabits = userHabits.filter((h) => !!dayRecord.habits[h.id]);
  const pendingHabits = userHabits.filter((h) => !dayRecord.habits[h.id]);
  const currentHabit = pendingHabits[0] ?? null;
  const allDone = pendingHabits.length === 0;

  const handleToggleHabit = (habitId: string) => {
    if (!selectedUser) return;

    const isCurrentlyCompleted = Boolean(dayRecord.habits[habitId]);
    const isFinishingDay = !isCurrentlyCompleted && pendingHabits.length === 1;

    completeHabit(selectedUser, today, habitId);

    if (!isCurrentlyCompleted) {
      burstCounterRef.current += 1;
      setConfettiState({
        burstKey: burstCounterRef.current,
        variant: isFinishingDay ? "big" : "small",
      });
    }
  };

  return (
    <div className="space-y-4 pb-1">
      <DailyQuestCard
        date={today}
        completed={completedHabits.length}
        total={userHabits.length}
        weekPoints={weekPoints}
        weeklyGoal={weeklyGoal}
      />
      <ProgressCard
        completed={completedHabits.length}
        total={userHabits.length}
        points={dayRecord.points + dayRecord.bonus}
      />

      {/* Progress dots */}
      {userHabits.length > 0 && (
        <QuestProgress total={userHabits.length} completed={completedHabits.length} />
      )}

      {/* Completed habits — compact rows */}
      <div className="space-y-2">
        <AnimatePresence>
          {completedHabits.map((h) => (
            <CompletedHabitRow
              key={h.id}
              habit={h}
              index={userHabits.indexOf(h)}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Current habit — featured card */}
      <AnimatePresence mode="wait">
        {currentHabit && (
          <HabitCard
            key={currentHabit.id}
            habit={currentHabit}
            completed={false}
            onToggle={() => handleToggleHabit(currentHabit.id)}
            disabled={false}
            index={userHabits.indexOf(currentHabit)}
          />
        )}
      </AnimatePresence>

      {/* Mystery teaser */}
      <AnimatePresence>
        {pendingHabits.length > 1 && (
          <motion.div
            key="teaser"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-3 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/50"
          >
            <span className="text-xl">🔒</span>
            <div>
              <p className="text-sm font-semibold text-slate-400 dark:text-slate-500">
                Siguiente misión...
              </p>
              <p className="text-xs text-slate-300 dark:text-slate-600">???</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* All done card */}
      <AnimatePresence>
        {allDone && userHabits.length > 0 && (
          <motion.div
            key="alldone"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 p-5 text-center text-white shadow-lg"
          >
            <p className="text-3xl">🎉</p>
            <p className="mt-1 text-lg font-bold">¡Todo listo!</p>
            <p className="text-sm opacity-90">
              Completaste todas las misiones de hoy
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <Confetti
        burstKey={confettiState?.burstKey ?? 0}
        variant={confettiState?.variant ?? null}
      />
    </div>
  );
};
