import type { UserWeek, User, WeekState } from "../types/models";

export const BONUS_POINTS = 2;

export function calculateDayPoints(dayRecord: UserWeek["days"][string], totalHabits: number): number {
  const completed = Object.values(dayRecord.habits).filter(Boolean).length;
  const bonus = completed === totalHabits ? BONUS_POINTS : 0;
  return completed + bonus;
}

export function calculateWeekWinner(week: WeekState): User | "tie" {
  const j = week.users["joaquin"].weekPoints;
  const t = week.users["tomas"].weekPoints;
  if (j > t) return "joaquin";
  if (t > j) return "tomas";
  return "tie";
}
