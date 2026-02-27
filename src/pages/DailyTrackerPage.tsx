import React, { useState } from "react";
import { useHabitStore } from "../store/habitStore";
import { ProgressCard } from "../components/ProgressCard";
import { Confetti } from "../components/Confetti";
import { DailyQuestCard } from "../components/DailyQuestCard";
import { QuestProgress } from "../components/QuestProgress";
import { getDayKey, getWeekKey } from "../lib/dates";
import HabitCard from "../components/HabitCard";

type HabitStatus = "pending" | "completed" | "failed";

export const DailyTrackerPage: React.FC = () => {
  const { selectedUser, weeks, habits, weeklyGoal, completeHabit, failHabit } =
    useHabitStore();
  const today = new Date();
  const weekKey = getWeekKey(today);
  const week = weeks[weekKey];
  const userWeek = selectedUser ? week?.users[selectedUser] : undefined;
  const dayKey = getDayKey(today);
  const dayRecord = userWeek?.days[dayKey] || {
    habits: {},
    failedHabits: {},
    points: 0,
    bonus: 0,
  };
  const weekPoints = userWeek?.weekPoints ?? 0;
  const [viewMode, setViewMode] = useState<"next" | "list">("next");
  const [confettiState, setConfettiState] = useState<{
    burstKey: number;
    variant: "small" | "big";
  } | null>(null);
  const burstCounterRef = React.useRef(0);

  const userHabits = selectedUser
    ? habits.filter(
        (habit) =>
          !habit.assignedUsers?.length || habit.assignedUsers.includes(selectedUser),
      )
    : habits;

  const getStatus = (habitId: string): HabitStatus => {
    if (dayRecord.habits[habitId]) return "completed";
    if (dayRecord.failedHabits[habitId]) return "failed";
    return "pending";
  };

  const completedHabits = userHabits.filter((habit) => getStatus(habit.id) === "completed");
  const failedHabits = userHabits.filter((habit) => getStatus(habit.id) === "failed");
  const pendingHabits = userHabits.filter((habit) => getStatus(habit.id) === "pending");
  const currentHabit = pendingHabits[0] ?? null;
  const orderedHabits = currentHabit
    ? [currentHabit, ...pendingHabits.slice(1), ...failedHabits, ...completedHabits]
    : [...failedHabits, ...completedHabits];

  const handleSetCompleted = (habitId: string) => {
    if (!selectedUser) return;

    const currentStatus = getStatus(habitId);
    const wasCompleted = currentStatus === "completed";
    const isFinishingDay = !wasCompleted && completedHabits.length + 1 === userHabits.length;

    completeHabit(selectedUser, today, habitId);

    if (!wasCompleted) {
      burstCounterRef.current += 1;
      setConfettiState({
        burstKey: burstCounterRef.current,
        variant: isFinishingDay ? "big" : "small",
      });
    }
  };

  const handleSetFailed = (habitId: string) => {
    if (!selectedUser) return;
    failHabit(selectedUser, today, habitId);
  };

  const allDone = completedHabits.length === userHabits.length && userHabits.length > 0;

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

      {userHabits.length > 0 && (
        <QuestProgress total={userHabits.length} completed={completedHabits.length} />
      )}

      <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/70">
        <button
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            viewMode === "next"
              ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-100"
              : "text-slate-600 dark:text-slate-300"
          }`}
          onClick={() => setViewMode("next")}
        >
          Siguiente
        </button>
        <button
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            viewMode === "list"
              ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-100"
              : "text-slate-600 dark:text-slate-300"
          }`}
          onClick={() => setViewMode("list")}
        >
          Listado
        </button>
        <div className="flex items-center justify-center text-xs font-semibold text-slate-600 dark:text-slate-300">
          ⏳ {pendingHabits.length} | ❌ {failedHabits.length}
        </div>
      </div>

      {viewMode === "next" && currentHabit && (
        <HabitCard
          key={currentHabit.id}
          habit={currentHabit}
          status={getStatus(currentHabit.id)}
          onCompleteToggle={() => handleSetCompleted(currentHabit.id)}
          onFailToggle={() => handleSetFailed(currentHabit.id)}
          disabled={false}
          index={userHabits.indexOf(currentHabit)}
          isPriority
        />
      )}

      {viewMode === "next" && !currentHabit && userHabits.length > 0 && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center dark:border-emerald-400/30 dark:bg-emerald-500/10">
          <p className="text-lg font-bold text-emerald-700 dark:text-emerald-200">
            No hay próxima misión
          </p>
          <p className="mt-1 text-sm text-emerald-700/90 dark:text-emerald-100/90">
            Todas tus misiones ya tienen estado hoy.
          </p>
        </div>
      )}

      {viewMode === "next" && pendingHabits.length > 1 && (
        <div className="flex items-center gap-3 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/50">
          <span className="text-xl">📋</span>
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">
              Quedan {pendingHabits.length - 1} misiones pendientes
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Cambiá a "Listado" para verlas todas.
            </p>
          </div>
        </div>
      )}

      {viewMode === "list" && orderedHabits.length > 0 && (
        <div className="space-y-3">
          {orderedHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              status={getStatus(habit.id)}
              onCompleteToggle={() => handleSetCompleted(habit.id)}
              onFailToggle={() => handleSetFailed(habit.id)}
              disabled={false}
              index={userHabits.indexOf(habit)}
              isPriority={habit.id === currentHabit?.id}
            />
          ))}
        </div>
      )}

      {viewMode === "list" && orderedHabits.length === 0 && (
        <div className="rounded-2xl border border-black/10 bg-white p-4 text-center text-sm text-slate-600 dark:border-white/20 dark:bg-slate-900/70 dark:text-slate-300">
          No hay hábitos configurados para hoy.
        </div>
      )}

      {allDone && (
        <div className="rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 p-5 text-center text-white shadow-lg">
          <p className="text-3xl">🎉</p>
          <p className="mt-1 text-lg font-bold">¡Todo listo!</p>
          <p className="text-sm opacity-90">Completaste todas las misiones de hoy</p>
        </div>
      )}

      <Confetti
        burstKey={confettiState?.burstKey ?? 0}
        variant={confettiState?.variant ?? null}
      />
    </div>
  );
};
