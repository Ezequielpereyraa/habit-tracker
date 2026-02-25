import type { HabitTrackerState, User, WeeklyGoal } from "../types/models";
import { cloudAppId, isCloudSyncEnabled, supabase } from "./supabase";

const SNAPSHOTS_TABLE = "app_snapshots";
const WEEKLY_GOALS_TABLE = "weekly_goals";
const HABIT_EVENTS_TABLE = "habit_events";

interface WeeklyGoalRow {
  week_key: string;
  target_points: number;
  reward_title: string;
  reward_hint: string;
}

interface HabitCompletionEvent {
  user: User;
  weekKey: string;
  dayKey: string;
  habitId: string;
  pointsEarned: number;
  bonusPoints: number;
}

interface SyncHabitDayEventsInput {
  user: User;
  weekKey: string;
  dayKey: string;
  completedHabitIds: string[];
  bonusCarrierHabitId: string | null;
}

export interface WeeklyUserStats {
  app_id: string;
  user_id: string;
  week_key: string;
  completed_habits: number;
  total_points: number;
  active_days: number;
  last_update_at: string | null;
}

export interface HabitEventRow {
  app_id: string;
  user_id: string;
  week_key: string;
  day_key: string;
  habit_id: string;
  points_earned: number;
  bonus_points: number;
  created_at: string;
  updated_at: string;
}

function mapWeeklyGoalRow(row: WeeklyGoalRow): WeeklyGoal {
  return {
    weekKey: row.week_key,
    targetPoints: row.target_points,
    rewardTitle: row.reward_title,
    rewardHint: row.reward_hint,
  };
}

export async function loadCloudSnapshot(): Promise<HabitTrackerState | null> {
  if (!isCloudSyncEnabled || !supabase) return null;

  const { data, error } = await supabase
    .from(SNAPSHOTS_TABLE)
    .select("state")
    .eq("app_id", cloudAppId)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo leer snapshot remoto: ${error.message}`);
  }

  const snapshot = data?.state;
  if (!snapshot) return null;
  return snapshot as HabitTrackerState;
}

export async function saveCloudSnapshot(state: HabitTrackerState): Promise<void> {
  if (!isCloudSyncEnabled || !supabase) return;

  const { error } = await supabase.from(SNAPSHOTS_TABLE).upsert(
    {
      app_id: cloudAppId,
      state,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: "app_id",
    },
  );

  if (error) {
    throw new Error(`No se pudo guardar snapshot remoto: ${error.message}`);
  }
}

export async function loadWeeklyGoalForWeek(
  weekKey: string,
): Promise<WeeklyGoal | null> {
  if (!isCloudSyncEnabled || !supabase) return null;

  const { data, error } = await supabase
    .from(WEEKLY_GOALS_TABLE)
    .select("week_key,target_points,reward_title,reward_hint")
    .eq("app_id", cloudAppId)
    .eq("week_key", weekKey)
    .maybeSingle<WeeklyGoalRow>();

  if (error) {
    throw new Error(`No se pudo leer meta semanal: ${error.message}`);
  }

  return data ? mapWeeklyGoalRow(data) : null;
}

export async function saveWeeklyGoal(goal: WeeklyGoal): Promise<void> {
  if (!isCloudSyncEnabled || !supabase) return;

  const { error } = await supabase.from(WEEKLY_GOALS_TABLE).upsert(
    {
      app_id: cloudAppId,
      week_key: goal.weekKey,
      target_points: goal.targetPoints,
      reward_title: goal.rewardTitle,
      reward_hint: goal.rewardHint,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: "app_id,week_key",
    },
  );

  if (error) {
    throw new Error(`No se pudo guardar meta semanal: ${error.message}`);
  }
}

export async function logHabitCompletionEvent(
  event: HabitCompletionEvent,
): Promise<void> {
  if (!isCloudSyncEnabled || !supabase) return;

  const { error } = await supabase.from(HABIT_EVENTS_TABLE).upsert(
    {
      app_id: cloudAppId,
      user_id: event.user,
      week_key: event.weekKey,
      day_key: event.dayKey,
      habit_id: event.habitId,
      points_earned: event.pointsEarned,
      bonus_points: event.bonusPoints,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: "app_id,user_id,day_key,habit_id",
    },
  );

  if (error) {
    throw new Error(`No se pudo registrar evento de habito: ${error.message}`);
  }
}

export async function resetCloudData(state: HabitTrackerState): Promise<void> {
  if (!isCloudSyncEnabled || !supabase) return;

  const [{ error: eventsError }, { error: goalsError }, { error: snapshotError }] =
    await Promise.all([
      supabase.from(HABIT_EVENTS_TABLE).delete().eq("app_id", cloudAppId),
      supabase.from(WEEKLY_GOALS_TABLE).delete().eq("app_id", cloudAppId),
      supabase.from(SNAPSHOTS_TABLE).delete().eq("app_id", cloudAppId),
    ]);

  if (eventsError || goalsError || snapshotError) {
    const errorMessage =
      eventsError?.message ?? goalsError?.message ?? snapshotError?.message;
    throw new Error(`No se pudo resetear datos remotos: ${errorMessage}`);
  }

  await Promise.all([saveCloudSnapshot(state), saveWeeklyGoal(state.weeklyGoal)]);
}

export async function loadWeeklyUserStats(
  options?: { limit?: number },
): Promise<WeeklyUserStats[]> {
  if (!isCloudSyncEnabled || !supabase) return [];

  const limit = options?.limit ?? 30;
  const { data, error } = await supabase
    .from("weekly_user_stats")
    .select(
      "app_id,user_id,week_key,completed_habits,total_points,active_days,last_update_at",
    )
    .eq("app_id", cloudAppId)
    .order("week_key", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`No se pudieron leer estadisticas semanales: ${error.message}`);
  }

  return (data ?? []) as WeeklyUserStats[];
}

export async function loadRecentHabitEvents(
  options?: { limit?: number },
): Promise<HabitEventRow[]> {
  if (!isCloudSyncEnabled || !supabase) return [];

  const limit = options?.limit ?? 100;
  const { data, error } = await supabase
    .from(HABIT_EVENTS_TABLE)
    .select(
      "app_id,user_id,week_key,day_key,habit_id,points_earned,bonus_points,created_at,updated_at",
    )
    .eq("app_id", cloudAppId)
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`No se pudieron leer eventos: ${error.message}`);
  }

  return (data ?? []) as HabitEventRow[];
}

export async function syncHabitDayEventsForDay(
  input: SyncHabitDayEventsInput,
): Promise<void> {
  if (!isCloudSyncEnabled || !supabase) return;

  const { data: existing, error: fetchError } = await supabase
    .from(HABIT_EVENTS_TABLE)
    .select("habit_id")
    .eq("app_id", cloudAppId)
    .eq("user_id", input.user)
    .eq("day_key", input.dayKey);

  if (fetchError) {
    throw new Error(`No se pudo leer eventos del dia: ${fetchError.message}`);
  }

  const existingIds = new Set((existing ?? []).map((row) => row.habit_id as string));
  const completedIds = new Set(input.completedHabitIds);
  const idsToDelete = [...existingIds].filter((habitId) => !completedIds.has(habitId));

  if (idsToDelete.length) {
    const { error: deleteError } = await supabase
      .from(HABIT_EVENTS_TABLE)
      .delete()
      .eq("app_id", cloudAppId)
      .eq("user_id", input.user)
      .eq("day_key", input.dayKey)
      .in("habit_id", idsToDelete);

    if (deleteError) {
      throw new Error(`No se pudo borrar evento desmarcado: ${deleteError.message}`);
    }
  }

  if (!input.completedHabitIds.length) return;

  const rows = input.completedHabitIds.map((habitId) => ({
    app_id: cloudAppId,
    user_id: input.user,
    week_key: input.weekKey,
    day_key: input.dayKey,
    habit_id: habitId,
    points_earned: 1,
    bonus_points: input.bonusCarrierHabitId === habitId ? 2 : 0,
    updated_at: new Date().toISOString(),
  }));

  const { error: upsertError } = await supabase.from(HABIT_EVENTS_TABLE).upsert(rows, {
    onConflict: "app_id,user_id,day_key,habit_id",
  });

  if (upsertError) {
    throw new Error(`No se pudo sincronizar eventos del dia: ${upsertError.message}`);
  }
}
