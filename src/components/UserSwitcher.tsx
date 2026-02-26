import React from "react";
import clsx from "clsx";
import type { User } from "../types/models";

interface UserSwitcherProps {
  currentUser: User;
  onSwitch: (user: User) => void;
}

const users: Array<{ id: User; label: string }> = [
  { id: "joaquin", label: "🦊 Joaquín" },
  { id: "tomas", label: "🐻 Tomás" },
  { id: "luciana", label: "🦋 Luciana" },
];

export const UserSwitcher: React.FC<UserSwitcherProps> = ({
  currentUser,
  onSwitch,
}) => (
  <div className="space-y-1">
    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
      Cambiar jugador
    </p>
    <div className="grid grid-cols-3 gap-1 rounded-2xl bg-black/5 p-1 dark:bg-white/10">
      {users.map((user) => (
        <button
          key={user.id}
          className={clsx(
            "rounded-xl px-3 py-2 text-sm font-semibold transition",
            currentUser === user.id
              ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-indigo-100"
              : "text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-white/10",
          )}
          onClick={() => onSwitch(user.id)}
        >
          {user.label}
        </button>
      ))}
    </div>
  </div>
);
