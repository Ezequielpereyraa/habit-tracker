import React from "react";
import { useHabitStore } from "./store/habitStore";
import { UserSelectPage } from "./pages/UserSelectPage";
import { DailyTrackerPage } from "./pages/DailyTrackerPage";
import { WeekSummaryPage } from "./pages/WeekSummaryPage";
import { HistoryPage } from "./pages/HistoryPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AppShell } from "./components/AppShell";
import { Tabs } from "./components/Tabs";
import { UserSwitcher } from "./components/UserSwitcher";
import { getWeekKey } from "./lib/dates";

const userLabels: Record<import("./types/models").User, string> = {
  joaquin: "🦊 Joaquín",
  tomas: "🐻 Tomás",
  luciana: "🦋 Luciana",
};

type AppRoute = "home" | "admin";

function routeFromPath(pathname: string): AppRoute {
  return pathname === "/admin" ? "admin" : "home";
}

export const App: React.FC = () => {
  const {
    selectedUser,
    setUser,
    weeks,
    isHydrating,
    remoteEnabled,
    remoteError,
  } = useHabitStore();
  const [page, setPage] = React.useState("tracker");
  const [route, setRoute] = React.useState<AppRoute>(() =>
    routeFromPath(window.location.pathname),
  );
  const today = new Date();

  React.useEffect(() => {
    void useHabitStore.getState().hydrateFromCloud();
  }, []);

  React.useEffect(() => {
    const handlePopState = () => {
      setRoute(routeFromPath(window.location.pathname));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigateTo = (path: "/" | "/admin") => {
    window.history.pushState({}, "", path);
    setRoute(routeFromPath(path));
  };

  if (isHydrating) {
    return (
      <AppShell className="flex h-full items-center justify-center">
        <div className="space-y-2 text-center">
          <p className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Sincronizando datos...
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-300">
            Cargando progreso desde Supabase.
          </p>
        </div>
      </AppShell>
    );
  }

  if (route === "admin") {
    return (
      <AppShell className="flex h-full min-h-0 flex-col">
        <section className="min-h-0 flex-1 overflow-y-auto pr-1">
          <AdminDashboardPage onBack={() => navigateTo("/")} />
        </section>
      </AppShell>
    );
  }

  if (!selectedUser) {
    return (
      <AppShell className="flex h-full flex-col justify-center sm:max-w-xl">
        <UserSelectPage />
      </AppShell>
    );
  }

  const weekKey = getWeekKey(today);
  const weekPoints = weeks[weekKey]?.users[selectedUser]?.weekPoints ?? 0;
  const weekdayNameRaw = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
  }).format(today);
  const weekdayName =
    weekdayNameRaw.charAt(0).toUpperCase() + weekdayNameRaw.slice(1);
  const dayNumber = today.getDate();

  return (
    <AppShell className="flex h-full min-h-0 flex-col">
      <header className="space-y-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Aventura de Habitos ✨
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
            {userLabels[selectedUser]}
          </span>
          <span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-semibold text-sky-700 dark:bg-sky-500/20 dark:text-sky-100">
            📅 {weekdayName} {dayNumber}
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700 dark:bg-amber-500/20 dark:text-amber-100">
            ⭐ {weekPoints} pts esta semana
          </span>
          {remoteEnabled ? (
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                remoteError
                  ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-100"
                  : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-100"
              }`}
            >
              {remoteError ? "Nube: con errores" : "Nube: conectada"}
            </span>
          ) : (
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-200">
              Nube: desactivada
            </span>
          )}
        </div>
        <UserSwitcher currentUser={selectedUser} onSwitch={setUser} />
        <button
          className="w-fit rounded-xl border border-black/10 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/20 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          onClick={() => navigateTo("/admin")}
        >
          Abrir dashboard
        </button>
      </header>

      <Tabs active={page} onChange={setPage} />

      <section className="min-h-0 flex-1 overflow-y-auto pr-1">
        {page === "tracker" && <DailyTrackerPage />}
        {page === "week" && <WeekSummaryPage />}
        {page === "history" && <HistoryPage />}
      </section>
    </AppShell>
  );
};
