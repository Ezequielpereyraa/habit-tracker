import React from "react";
import type { Habit, User } from "../types/models";
import { useHabitStore } from "../store/habitStore";
import { getWeekKey } from "../lib/dates";
import { ConfirmModal } from "../components/ConfirmModal";
import {
  loadRecentHabitEvents,
  loadWeeklyUserStats,
  type HabitEventRow,
  type WeeklyUserStats,
} from "../lib/cloudStorage";

interface AdminDashboardPageProps {
  onBack: () => void;
}

const ALL_USERS: User[] = ["joaquin", "tomas", "luciana"];
const USER_LABELS: Record<User, string> = {
  joaquin: "🦊 Joaquín",
  tomas: "🐻 Tomás",
  luciana: "🦋 Luciana",
};

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function ensureUniqueId(baseId: string, usedIds: Set<string>): string {
  if (!usedIds.has(baseId)) return baseId;
  let index = 2;
  while (usedIds.has(`${baseId}-${index}`)) {
    index += 1;
  }
  return `${baseId}-${index}`;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onBack,
}) => {
  const {
    weeks,
    habits,
    weeklyGoal,
    remoteEnabled,
    remoteError,
    setWeeklyGoal,
    setHabits,
    resetProgress,
  } = useHabitStore();

  const [habitDrafts, setHabitDrafts] = React.useState<Habit[]>(habits);
  const [goalTarget, setGoalTarget] = React.useState(weeklyGoal.targetPoints);
  const [goalTitle, setGoalTitle] = React.useState(weeklyGoal.rewardTitle);
  const [goalHint, setGoalHint] = React.useState(weeklyGoal.rewardHint);
  const [saveMessage, setSaveMessage] = React.useState<string | null>(null);
  const [isResetOpen, setIsResetOpen] = React.useState(false);
  const [statsLoading, setStatsLoading] = React.useState(false);
  const [statsError, setStatsError] = React.useState<string | null>(null);
  const [weeklyStats, setWeeklyStats] = React.useState<WeeklyUserStats[]>([]);
  const [recentEvents, setRecentEvents] = React.useState<HabitEventRow[]>([]);

  React.useEffect(() => {
    setHabitDrafts(habits);
  }, [habits]);

  React.useEffect(() => {
    setGoalTarget(weeklyGoal.targetPoints);
    setGoalTitle(weeklyGoal.rewardTitle);
    setGoalHint(weeklyGoal.rewardHint);
  }, [weeklyGoal]);

  React.useEffect(() => {
    if (!remoteEnabled) return;

    setStatsLoading(true);
    setStatsError(null);
    Promise.all([loadWeeklyUserStats({ limit: 20 }), loadRecentHabitEvents({ limit: 30 })])
      .then(([stats, events]) => {
        setWeeklyStats(stats);
        setRecentEvents(events);
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error ? error.message : "No se pudieron cargar estadisticas.";
        setStatsError(message);
      })
      .finally(() => {
        setStatsLoading(false);
      });
  }, [remoteEnabled, weeks]);

  const todayWeekKey = React.useMemo(() => getWeekKey(new Date()), []);

  const week = weeks[todayWeekKey];
  const joaquinPoints = week?.users.joaquin.weekPoints ?? 0;
  const tomasPoints = week?.users.tomas.weekPoints ?? 0;

  const updateHabitField = (index: number, field: keyof Habit, value: string) => {
    setHabitDrafts((prev) =>
      prev.map((habit, i) => (i === index ? { ...habit, [field]: value } : habit)),
    );
  };

  const updateHabitAssignedUsers = (index: number, user: User, checked: boolean) => {
    setHabitDrafts((prev) =>
      prev.map((habit, i) => {
        if (i !== index) return habit;
        const current = habit.assignedUsers ?? ALL_USERS;
        const next = checked
          ? ([...new Set([...current, user])] as User[])
          : current.filter((u) => u !== user);
        return {
          ...habit,
          assignedUsers: next.length === ALL_USERS.length ? undefined : next,
        };
      }),
    );
  };

  const addHabitDraft = () => {
    setHabitDrafts((prev) => [
      ...prev,
      {
        id: `tmp-${prev.length + 1}-${Date.now()}`,
        name: "",
        emoji: "✅",
        guide: "",
      },
    ]);
  };

  const removeHabitDraft = (index: number) => {
    setHabitDrafts((prev) => prev.filter((_, i) => i !== index));
  };

  const saveHabitChanges = () => {
    const usedIds = new Set<string>();
    const sanitized: Habit[] = [];

    habitDrafts.forEach((habit) => {
      const name = habit.name.trim();
      if (!name) return;

      const idBase = habit.id.startsWith("tmp-") ? slugify(name) : habit.id.trim();
      const fallbackId = idBase || slugify(name) || "habito";
      const uniqueId = ensureUniqueId(fallbackId, usedIds);
      usedIds.add(uniqueId);

      const assignedUsers =
        habit.assignedUsers && habit.assignedUsers.length < ALL_USERS.length
          ? habit.assignedUsers
          : undefined;
      sanitized.push({
        id: uniqueId,
        name,
        emoji: habit.emoji.trim() || "✅",
        guide: habit.guide?.trim() || "",
        ...(assignedUsers ? { assignedUsers } : {}),
      });
    });

    if (!sanitized.length) {
      setSaveMessage("Necesitas al menos una tarea.");
      return;
    }

    setHabits(sanitized);
    setSaveMessage("Tareas actualizadas.");
    setTimeout(() => setSaveMessage(null), 1800);
  };

  const saveGoalChanges = () => {
    setWeeklyGoal({
      weekKey: getWeekKey(new Date()),
      targetPoints: Math.max(1, goalTarget),
      rewardTitle: goalTitle,
      rewardHint: goalHint,
    });
    setSaveMessage("Meta y premio semanal actualizados.");
    setTimeout(() => setSaveMessage(null), 1800);
  };

  return (
    <div className="space-y-4 pb-6">
      <header className="space-y-2">
        <button
          className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/20 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          onClick={onBack}
        >
          ← Volver a la app
        </button>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Dashboard Admin
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Edita tareas, premio semanal y revisa estadisticas generales.
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
            Semana actual
          </p>
          <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-100">
            🦊 Joaquín: {joaquinPoints} pts
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-100">
            🐻 Tomás: {tomasPoints} pts
          </p>
        </div>

        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
            Estado nube
          </p>
          <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-100">
            {remoteEnabled ? "Conectado a Supabase" : "No configurado"}
          </p>
          {remoteError ? (
            <p className="mt-1 text-xs text-red-600 dark:text-red-300">{remoteError}</p>
          ) : null}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Premio semanal
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Meta de puntos
            </span>
            <input
              type="number"
              min={1}
              className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-white/20 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400"
              value={goalTarget}
              onChange={(event) => setGoalTarget(Number(event.target.value))}
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Titulo del premio
            </span>
            <input
              type="text"
              className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-white/20 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400"
              value={goalTitle}
              onChange={(event) => setGoalTitle(event.target.value)}
            />
          </label>
        </div>
        <label className="space-y-1">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Mensaje para chicos
          </span>
          <textarea
            className="min-h-20 w-full rounded-xl border border-black/10 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-white/20 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400"
            value={goalHint}
            onChange={(event) => setGoalHint(event.target.value)}
          />
        </label>
        <button
          className="rounded-xl bg-gradient-to-r from-indigo-500 to-pink-500 px-4 py-2 text-sm font-semibold text-white shadow"
          onClick={saveGoalChanges}
        >
          Guardar premio semanal
        </button>
      </section>

      <section className="space-y-3 rounded-2xl border border-red-300/60 bg-red-50 p-4 shadow-sm dark:border-red-400/30 dark:bg-red-500/10">
        <h2 className="text-lg font-bold text-red-700 dark:text-red-200">
          Zona sensible
        </h2>
        <p className="text-sm text-red-700/90 dark:text-red-200/90">
          Desde acá podés borrar todo el progreso (historial, puntos y usuario).
        </p>
        <button
          className="rounded-xl border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 dark:border-red-400/30 dark:bg-red-500/20 dark:text-red-100 dark:hover:bg-red-500/30"
          onClick={() => setIsResetOpen(true)}
        >
          Borrar progreso completo
        </button>
      </section>

      <section className="space-y-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Tareas (habitos)
          </h2>
          <button
            className="rounded-xl border border-black/10 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/20 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            onClick={addHabitDraft}
          >
            + Agregar tarea
          </button>
        </div>

        <div className="space-y-3">
          {habitDrafts.map((habit, index) => (
            <div
              key={`${habit.id}-${index}`}
              className="grid gap-2 rounded-xl border border-black/10 p-3 dark:border-white/15"
            >
              <div className="grid gap-2 sm:grid-cols-[70px_1fr]">
                <input
                  type="text"
                  maxLength={3}
                  className="rounded-lg border border-black/10 px-2 py-2 text-center text-xl text-slate-900 placeholder:text-slate-400 dark:border-white/20 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400"
                  value={habit.emoji}
                  onChange={(event) =>
                    updateHabitField(index, "emoji", event.target.value)
                  }
                />
                <input
                  type="text"
                  className="rounded-lg border border-black/10 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-white/20 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400"
                  placeholder="Nombre de tarea"
                  value={habit.name}
                  onChange={(event) =>
                    updateHabitField(index, "name", event.target.value)
                  }
                />
              </div>
              <textarea
                className="min-h-16 rounded-lg border border-black/10 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-white/20 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400"
                placeholder="Guia clara de que tiene que hacer"
                value={habit.guide ?? ""}
                onChange={(event) =>
                  updateHabitField(index, "guide", event.target.value)
                }
              />
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Para:
                </span>
                {ALL_USERS.map((u) => {
                  const isChecked =
                    !habit.assignedUsers?.length || habit.assignedUsers.includes(u);
                  return (
                    <label
                      key={u}
                      className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(event) =>
                          updateHabitAssignedUsers(index, u, event.target.checked)
                        }
                        className="rounded"
                      />
                      {USER_LABELS[u]}
                    </label>
                  );
                })}
              </div>
              <button
                className="w-fit rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 dark:border-red-400/30 dark:bg-red-500/20 dark:text-red-100"
                onClick={() => removeHabitDraft(index)}
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>

        <button
          className="rounded-xl bg-gradient-to-r from-indigo-500 to-pink-500 px-4 py-2 text-sm font-semibold text-white shadow"
          onClick={saveHabitChanges}
        >
          Guardar tareas
        </button>
        {saveMessage ? (
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
            {saveMessage}
          </p>
        ) : null}
      </section>

      <section className="space-y-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Estadisticas remotas
        </h2>
        {statsLoading ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">Cargando...</p>
        ) : null}
        {statsError ? (
          <p className="text-sm text-red-600 dark:text-red-300">{statsError}</p>
        ) : null}

        {!statsLoading && !statsError ? (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Puntos por semana
              </p>
              <div className="overflow-x-auto rounded-xl border border-black/10 dark:border-white/15">
                <table className="min-w-full text-left text-xs text-slate-700 dark:text-slate-100">
                  <thead className="bg-black/5 dark:bg-white/10">
                    <tr>
                      <th className="px-3 py-2">Semana</th>
                      <th className="px-3 py-2">Usuario</th>
                      <th className="px-3 py-2">Puntos</th>
                      <th className="px-3 py-2">Habitos</th>
                      <th className="px-3 py-2">Dias activos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weeklyStats.map((row) => (
                      <tr key={`${row.week_key}-${row.user_id}`} className="border-t border-black/5 dark:border-white/10">
                        <td className="px-3 py-2">{row.week_key}</td>
                        <td className="px-3 py-2">{row.user_id}</td>
                        <td className="px-3 py-2">{row.total_points}</td>
                        <td className="px-3 py-2">{row.completed_habits}</td>
                        <td className="px-3 py-2">{row.active_days}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Ultimos eventos
              </p>
              <div className="overflow-x-auto rounded-xl border border-black/10 dark:border-white/15">
                <table className="min-w-full text-left text-xs text-slate-700 dark:text-slate-100">
                  <thead className="bg-black/5 dark:bg-white/10">
                    <tr>
                      <th className="px-3 py-2">Fecha</th>
                      <th className="px-3 py-2">Usuario</th>
                      <th className="px-3 py-2">Habito</th>
                      <th className="px-3 py-2">Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentEvents.map((event, index) => (
                      <tr key={`${event.user_id}-${event.habit_id}-${index}`} className="border-t border-black/5 dark:border-white/10">
                        <td className="px-3 py-2">{event.day_key}</td>
                        <td className="px-3 py-2">{event.user_id}</td>
                        <td className="px-3 py-2">{event.habit_id}</td>
                        <td className="px-3 py-2">
                          {event.points_earned + event.bonus_points}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <ConfirmModal
        open={isResetOpen}
        title="¿Borrar todo el progreso?"
        description="Esta acción reinicia puntos, historial, tareas completadas y usuario actual."
        confirmLabel="Sí, borrar todo"
        cancelLabel="Cancelar"
        onCancel={() => setIsResetOpen(false)}
        onConfirm={() => {
          resetProgress();
          setIsResetOpen(false);
        }}
      />
    </div>
  );
};
