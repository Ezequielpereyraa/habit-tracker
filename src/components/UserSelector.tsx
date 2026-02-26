import React from "react";
import { useHabitStore } from "../store/habitStore";
import type { User } from "../types/models";

const users = [
  { id: "joaquin", name: "Joaquín", emoji: "🦊" },
  { id: "tomas", name: "Tomás", emoji: "🐻" },
  { id: "luciana", name: "Luciana", emoji: "🦋" },
] satisfies Array<{ id: User; name: string; emoji: string }>;

export const UserSelector: React.FC = () => {
  const setUser = useHabitStore((s) => s.setUser);

  return (
    <div className="space-y-4 text-center">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
        Aventura de Habitos ✨
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">Elegí tu perfil</p>
      <div className="grid grid-cols-3 gap-3">
        {users.map((u) => (
          <button
            key={u.id}
            className="flex h-36 flex-col items-center justify-center rounded-2xl border border-black/5 bg-white p-4 text-center text-base font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100"
            onClick={() => setUser(u.id)}
          >
            <span className="mb-2 text-5xl">{u.emoji}</span>
            <span>{u.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
