import type { UserWeek, User, WeekState } from "../types/models";

export const BONUS_POINTS = 2;

export function calculateDayPoints(dayRecord: UserWeek["days"][string], totalHabits: number): number {
  const completed = Object.values(dayRecord.habits).filter(Boolean).length;
  const bonus = completed === totalHabits ? BONUS_POINTS : 0;
  return completed + bonus;
}

export function calculateWeekWinner(week: WeekState): User | "tie" {
  const entries = Object.entries(week.users) as [User, { weekPoints: number }][];
  const maxPoints = Math.max(...entries.map(([, u]) => u.weekPoints));
  const leaders = entries.filter(([, u]) => u.weekPoints === maxPoints);
  if (leaders.length === 1) return leaders[0][0];
  return "tie";
}
