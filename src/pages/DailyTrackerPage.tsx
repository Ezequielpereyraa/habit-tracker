import React, { useState } from "react";
import { useHabitStore } from "../store/habitStore";
import { HabitCard } from "../components/HabitCard";
import { ProgressCard } from "../components/ProgressCard";
import { Confetti } from "../components/Confetti";
import { DailyQuestCard } from "../components/DailyQuestCard";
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

  const completed = Object.values(dayRecord.habits).filter(Boolean).length;

  const handleToggleHabit = (habitId: string) => {
    if (!selectedUser) return;

    const isCurrentlyCompleted = Boolean(dayRecord.habits[habitId]);
    const isFinishingDay = !isCurrentlyCompleted && completed + 1 === habits.length;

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
        completed={completed}
        total={habits.length}
        weekPoints={weekPoints}
        weeklyGoal={weeklyGoal}
      />
      <ProgressCard
        completed={completed}
        total={habits.length}
        points={dayRecord.points + dayRecord.bonus}
      />
      <div className="space-y-3">
        {habits.map((h) => (
          <HabitCard
            key={h.id}
            habit={h}
            completed={!!dayRecord.habits[h.id]}
            onToggle={() => handleToggleHabit(h.id)}
            disabled={false}
          />
        ))}
      </div>

      <Confetti
        burstKey={confettiState?.burstKey ?? 0}
        variant={confettiState?.variant ?? null}
      />
    </div>
  );
};
