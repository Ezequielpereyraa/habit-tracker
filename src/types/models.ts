export type User = "joaquin" | "tomas";

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  guide?: string;
}

export interface WeeklyGoal {
  weekKey: string;
  targetPoints: number;
  rewardTitle: string;
  rewardHint: string;
}

export interface DayRecord {
  habits: Record<string, boolean>;
  points: number;
  bonus: number;
}

export interface UserWeek {
  days: Record<string, DayRecord>;
  weekPoints: number;
}

export interface WeekState {
  users: Record<User, UserWeek>;
  winner: User | "tie" | null;
}

export interface HabitTrackerState {
  selectedUser: User | null;
  weeks: Record<string, WeekState>;
  habits: Habit[];
  weeklyGoal: WeeklyGoal;
}
