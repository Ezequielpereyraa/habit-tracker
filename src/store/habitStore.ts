import { create } from "zustand";
import type {
  DayRecord,
  Habit,
  HabitTrackerState,
  User,
  WeekState,
  WeeklyGoal,
} from "../types/models";
import {
  loadCloudSnapshot,
  loadWeeklyGoalForWeek,
  resetCloudData,
  saveCloudSnapshot,
  saveWeeklyGoal,
  syncHabitDayEventsForDay,
} from "../lib/cloudStorage";
import { isCloudSyncEnabled } from "../lib/supabase";
import { loadState, saveState } from "../lib/storage";
import { getWeekKey, getDayKey } from "../lib/dates";
import { calculateWeekWinner } from "../lib/scoring";

const initialHabits: Habit[] = [
  {
    id: "breakfast",
    name: "Comer desayuno",
    emoji: "🍞",
    guide: "Sentate a desayunar y llevá tu plato a la cocina al terminar.",
  },
  {
    id: "breakfastClean",
    name: "Dejar mesa del desayuno limpia",
    emoji: "🧹",
    guide: "Limpiá migas, acomodá silla y guardá taza/plato.",
  },
  {
    id: "mealClean",
    name: "Ordenar después de comer",
    emoji: "🍽️",
    guide: "Llevá platos y cubiertos, y dejá la mesa lista para el próximo uso.",
  },
  {
    id: "snack",
    name: "Preparar y ordenar merienda",
    emoji: "🥛",
    guide: "Merienda lista, envoltorios a la basura y cosas guardadas.",
  },
  {
    id: "bath",
    name: "Baño completo",
    emoji: "🛁",
    guide: "Ducha, jabón, shampoo, secarse bien y ropa limpia.",
  },
];

const DEFAULT_WEEKLY_TARGET = 30;
const DEFAULT_WEEKLY_REWARD_TITLE = "Elegir actividad especial del fin de semana";
const DEFAULT_WEEKLY_REWARD_HINT =
  "Si llegás a la meta semanal, vos elegís el plan especial.";

const createDefaultWeeklyGoal = (weekKey: string): WeeklyGoal => ({
  weekKey,
  targetPoints: DEFAULT_WEEKLY_TARGET,
  rewardTitle: DEFAULT_WEEKLY_REWARD_TITLE,
  rewardHint: DEFAULT_WEEKLY_REWARD_HINT,
});

const USERS: User[] = ["joaquin", "tomas", "luciana"];
const USER_SET = new Set<User>(USERS);

function isUser(value: unknown): value is User {
  return typeof value === "string" && USER_SET.has(value as User);
}

const createEmptyDayRecord = (): DayRecord => ({
  habits: {},
  failedHabits: {},
  points: 0,
  bonus: 0,
});

function getActiveHabitsForUser(habits: Habit[], user: User): Habit[] {
  return habits.filter(
    (habit) => !habit.assignedUsers?.length || habit.assignedUsers.includes(user),
  );
}

function normalizeDayRecord(rawDay: unknown, totalHabits: number): DayRecord {
  const day = (rawDay as Partial<DayRecord> | undefined) ?? createEmptyDayRecord();
  const completedHabits = Object.fromEntries(
    Object.entries(day?.habits ?? {}).filter(([, isDone]) => Boolean(isDone)),
  );
  const failedHabits = Object.fromEntries(
    Object.entries(day?.failedHabits ?? {}).filter(
      ([habitId, isFailed]) => Boolean(isFailed) && !completedHabits[habitId],
    ),
  );

  const completed = Object.keys(completedHabits).length;
  const bonus = totalHabits > 0 && completed === totalHabits ? 2 : 0;

  return {
    habits: completedHabits,
    failedHabits,
    points: completed,
    bonus,
  };
}

const createEmptyWeek = (): WeekState => ({
  users: {
    joaquin: { days: {}, weekPoints: 0 },
    tomas: { days: {}, weekPoints: 0 },
    luciana: { days: {}, weekPoints: 0 },
  },
  winner: null,
});

type HabitStore = HabitTrackerState & {
  isHydrating: boolean;
  remoteEnabled: boolean;
  lastSyncedAt: string | null;
  remoteError: string | null;
  setUser: (user: User) => void;
  completeHabit: (user: User, date: Date, habitId: string) => void;
  failHabit: (user: User, date: Date, habitId: string) => void;
  resetProgress: () => void;
  setWeeklyGoal: (
    goal: Omit<WeeklyGoal, "weekKey"> & { weekKey?: string },
  ) => void;
  setHabits: (habits: Habit[]) => void;
  hydrateFromCloud: () => Promise<void>;
};

function ensureWeekExists(weeks: Record<string, WeekState>, weekKey: string) {
  if (!weeks[weekKey]) {
    weeks[weekKey] = createEmptyWeek();
  }
}

function normalizeState(
  state: HabitTrackerState | null,
  weekKey: string,
): HabitTrackerState {
  const habits = state?.habits?.length ? state.habits : initialHabits;
  const weeks: Record<string, WeekState> = {};

  for (const [entryWeekKey, entryWeek] of Object.entries(state?.weeks ?? {})) {
    const users: WeekState["users"] = {
      joaquin: { days: {}, weekPoints: 0 },
      tomas: { days: {}, weekPoints: 0 },
      luciana: { days: {}, weekPoints: 0 },
    };

    USERS.forEach((user) => {
      const sourceUserWeek = entryWeek.users[user];
      const totalHabits = getActiveHabitsForUser(habits, user).length;
      const days = Object.fromEntries(
        Object.entries(sourceUserWeek?.days ?? {}).map(([dayKey, rawDay]) => [
          dayKey,
          normalizeDayRecord(rawDay, totalHabits),
        ]),
      );
      const weekPoints = Object.values(days).reduce(
        (acc, day) => acc + day.points + day.bonus,
        0,
      );
      users[user] = { days, weekPoints };
    });

    weeks[entryWeekKey] = {
      users,
      winner: calculateWeekWinner({ users, winner: null }),
    };
  }

  ensureWeekExists(weeks, weekKey);

  const weeklyGoal =
    state?.weeklyGoal && state.weeklyGoal.weekKey === weekKey
      ? {
          ...state.weeklyGoal,
          targetPoints: Math.max(1, state.weeklyGoal.targetPoints),
        }
      : createDefaultWeeklyGoal(weekKey);

  return {
    selectedUser: isUser(state?.selectedUser) ? state.selectedUser : null,
    weeks,
    habits,
    weeklyGoal,
  };
}

function toPersistedState(state: HabitStore): HabitTrackerState {
  return {
    selectedUser: state.selectedUser,
    weeks: state.weeks,
    habits: state.habits,
    weeklyGoal: state.weeklyGoal,
  };
}

export const useHabitStore = create<HabitStore>((set, get) => {
  const currentWeekKey = getWeekKey(new Date());
  const initialState = normalizeState(loadState(), currentWeekKey);

  const syncSnapshot = (state: HabitStore) => {
    const snapshot = toPersistedState(state);
    saveState(snapshot);

    if (!isCloudSyncEnabled) return;

    void saveCloudSnapshot(snapshot)
      .then(() => {
        set({ lastSyncedAt: new Date().toISOString(), remoteError: null });
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error
            ? error.message
            : "No se pudo sincronizar con Supabase.";
        set({ remoteError: message });
      });
  };

  const syncDayEvents = (daySyncPayload: {
    user: User;
    weekKey: string;
    dayKey: string;
    completedHabitIds: string[];
    bonusCarrierHabitId: string | null;
  }) => {
    if (!isCloudSyncEnabled) return;

    void syncHabitDayEventsForDay(daySyncPayload).catch((error: unknown) => {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo sincronizar eventos remotos.";
      set({ remoteError: message });
    });
  };

  const updateHabitStatus = (
    user: User,
    date: Date,
    habitId: string,
    status: "completed" | "failed",
  ) => {
    let daySyncPayload: {
      user: User;
      weekKey: string;
      dayKey: string;
      completedHabitIds: string[];
      bonusCarrierHabitId: string | null;
    } | null = null;

    set((state) => {
      const weekKey = getWeekKey(date);
      const dayKey = getDayKey(date);
      const weekBase = state.weeks[weekKey] ?? createEmptyWeek();
      const week = { ...weekBase };
      const userWeek = { ...week.users[user] };
      const totalHabits = getActiveHabitsForUser(state.habits, user).length;
      const day = normalizeDayRecord(userWeek.days[dayKey], totalHabits);

      if (status === "completed") {
        const alreadyCompleted = Boolean(day.habits[habitId]);
        if (alreadyCompleted) {
          delete day.habits[habitId];
        } else {
          day.habits[habitId] = true;
        }
        delete day.failedHabits[habitId];
      } else {
        const alreadyFailed = Boolean(day.failedHabits[habitId]);
        if (alreadyFailed) {
          delete day.failedHabits[habitId];
        } else {
          day.failedHabits[habitId] = true;
        }
        delete day.habits[habitId];
      }

      const completed = Object.values(day.habits).filter(Boolean).length;
      day.points = completed;
      day.bonus = totalHabits > 0 && completed === totalHabits ? 2 : 0;

      userWeek.days[dayKey] = day;
      userWeek.weekPoints = Object.values(userWeek.days).reduce(
        (acc, currentDay) => acc + currentDay.points + currentDay.bonus,
        0,
      );

      week.users[user] = userWeek;
      week.winner = calculateWeekWinner(week);

      const completedHabitIds = Object.entries(day.habits)
        .filter(([, isDone]) => Boolean(isDone))
        .map(([id]) => id)
        .sort();
      const bonusCarrierHabitId =
        day.bonus > 0 && completedHabitIds.length
          ? completedHabitIds[completedHabitIds.length - 1]
          : null;

      daySyncPayload = {
        user,
        weekKey,
        dayKey,
        completedHabitIds,
        bonusCarrierHabitId,
      };

      return { weeks: { ...state.weeks, [weekKey]: week } };
    });

    syncSnapshot(get());
    if (daySyncPayload) {
      syncDayEvents(daySyncPayload);
    }
  };

  return {
    ...initialState,
    isHydrating: isCloudSyncEnabled,
    remoteEnabled: isCloudSyncEnabled,
    lastSyncedAt: null,
    remoteError: null,
    setUser: (user) => {
      set({ selectedUser: user });
      syncSnapshot(get());
    },
    completeHabit: (user, date, habitId) =>
      updateHabitStatus(user, date, habitId, "completed"),
    failHabit: (user, date, habitId) =>
      updateHabitStatus(user, date, habitId, "failed"),
    setWeeklyGoal: (goalInput) => {
      const weekKey = goalInput.weekKey ?? getWeekKey(new Date());
      const rewardTitle = goalInput.rewardTitle.trim();
      const rewardHint = goalInput.rewardHint.trim();
      const nextGoal: WeeklyGoal = {
        weekKey,
        targetPoints: Math.max(1, goalInput.targetPoints),
        rewardTitle: rewardTitle || DEFAULT_WEEKLY_REWARD_TITLE,
        rewardHint: rewardHint || DEFAULT_WEEKLY_REWARD_HINT,
      };

      set({ weeklyGoal: nextGoal });
      syncSnapshot(get());

      if (!isCloudSyncEnabled) return;

      void saveWeeklyGoal(nextGoal).catch((error: unknown) => {
        const message =
          error instanceof Error
            ? error.message
            : "No se pudo guardar meta semanal en Supabase.";
        set({ remoteError: message });
      });
    },
    setHabits: (nextHabitsInput) => {
      const nextHabits = nextHabitsInput.filter(
        (habit, index, array) =>
          habit.id.trim() &&
          habit.name.trim() &&
          array.findIndex((entry) => entry.id === habit.id) === index,
      );

      if (!nextHabits.length) return;

      set((state) => {
        const allowedHabitIds = new Set(nextHabits.map((habit) => habit.id));
        const recalculatedWeeks: Record<string, WeekState> = {};

        for (const [weekKey, week] of Object.entries(state.weeks)) {
          const users: WeekState["users"] = {
            joaquin: { days: {}, weekPoints: 0 },
            tomas: { days: {}, weekPoints: 0 },
            luciana: { days: {}, weekPoints: 0 },
          };

          USERS.forEach((userId) => {
            const sourceUserWeek = week.users[userId];
            const userHabitCount = getActiveHabitsForUser(nextHabits, userId).length;
            const updatedDays = Object.fromEntries(
              Object.entries(sourceUserWeek.days).map(([dayKey, rawDay]) => {
                const day = normalizeDayRecord(rawDay, userHabitCount);
                const filteredHabits = Object.fromEntries(
                  Object.entries(day.habits).filter(([habitId, isDone]) => {
                    if (!allowedHabitIds.has(habitId) || !isDone) return false;
                    const habit = nextHabits.find((h) => h.id === habitId);
                    if (!habit) return false;
                    return (
                      !habit.assignedUsers?.length ||
                      habit.assignedUsers.includes(userId)
                    );
                  }),
                );
                const filteredFailedHabits = Object.fromEntries(
                  Object.entries(day.failedHabits).filter(([habitId, isFailed]) => {
                    if (!allowedHabitIds.has(habitId) || !isFailed) return false;
                    if (filteredHabits[habitId]) return false;
                    const habit = nextHabits.find((h) => h.id === habitId);
                    if (!habit) return false;
                    return (
                      !habit.assignedUsers?.length ||
                      habit.assignedUsers.includes(userId)
                    );
                  }),
                );
                const completed = Object.values(filteredHabits).filter(Boolean).length;
                const bonus =
                  userHabitCount > 0 && completed === userHabitCount ? 2 : 0;
                return [
                  dayKey,
                  {
                    habits: filteredHabits,
                    failedHabits: filteredFailedHabits,
                    points: completed,
                    bonus,
                  },
                ];
              }),
            );

            const weekPoints = Object.values(updatedDays).reduce(
              (acc, day) => acc + day.points + day.bonus,
              0,
            );

            users[userId] = {
              days: updatedDays,
              weekPoints,
            };
          });

          const nextWeek: WeekState = {
            users,
            winner: calculateWeekWinner({ users, winner: null }),
          };
          recalculatedWeeks[weekKey] = nextWeek;
        }

        return {
          habits: nextHabits,
          weeks: recalculatedWeeks,
        };
      });

      syncSnapshot(get());
    },
    resetProgress: () => {
      const weekKey = getWeekKey(new Date());
      const resetState = normalizeState(
        {
          selectedUser: null,
          weeks: {},
          habits: initialHabits,
          weeklyGoal: createDefaultWeeklyGoal(weekKey),
        },
        weekKey,
      );

      set({
        selectedUser: resetState.selectedUser,
        weeks: resetState.weeks,
        habits: resetState.habits,
        weeklyGoal: resetState.weeklyGoal,
      });

      const snapshot = toPersistedState(get());
      saveState(snapshot);

      if (!isCloudSyncEnabled) {
        set({ lastSyncedAt: null, remoteError: null });
        return;
      }

      void resetCloudData(snapshot)
        .then(() => {
          set({ lastSyncedAt: new Date().toISOString(), remoteError: null });
        })
        .catch((error: unknown) => {
          const message =
            error instanceof Error
              ? error.message
              : "No se pudo resetear la nube.";
          set({ remoteError: message });
        });
    },
    hydrateFromCloud: async () => {
      if (!isCloudSyncEnabled) {
        set({ isHydrating: false, remoteEnabled: false });
        return;
      }

      set({ isHydrating: true, remoteError: null, remoteEnabled: true });

      try {
        const weekKey = getWeekKey(new Date());
        const [remoteSnapshot, remoteGoal] = await Promise.all([
          loadCloudSnapshot(),
          loadWeeklyGoalForWeek(weekKey),
        ]);

        if (!remoteSnapshot && !remoteGoal) {
          const localSnapshot = toPersistedState(get());
          await Promise.all([
            saveCloudSnapshot(localSnapshot),
            saveWeeklyGoal(localSnapshot.weeklyGoal),
          ]);
          set({
            isHydrating: false,
            lastSyncedAt: new Date().toISOString(),
            remoteError: null,
          });
          return;
        }

        const normalizedRemote = normalizeState(remoteSnapshot, weekKey);
        const mergedState: HabitTrackerState = {
          ...normalizedRemote,
          weeklyGoal: remoteGoal ?? normalizedRemote.weeklyGoal,
        };

        set({
          selectedUser: mergedState.selectedUser,
          weeks: mergedState.weeks,
          habits: mergedState.habits,
          weeklyGoal: mergedState.weeklyGoal,
          isHydrating: false,
          lastSyncedAt: new Date().toISOString(),
          remoteError: null,
        });
        saveState(mergedState);
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : "No se pudo cargar la informacion remota.";
        set({ isHydrating: false, remoteError: message });
      }
    },
  };
});
