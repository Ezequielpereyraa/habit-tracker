import React from "react";
import type { User } from "../types/models";

interface Props {
  winner: User | "tie" | null;
}

const USER_LABELS: Record<User, string> = {
  joaquin: "🦊 Joaquín",
  tomas: "🐻 Tomás",
  luciana: "🦋 Luciana",
};

export const WinnerBanner: React.FC<Props> = ({ winner }) => {
  if (!winner) return null;
  if (winner === "tie")
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-100/80 p-4 text-center text-base font-bold text-amber-800 dark:border-amber-300/30 dark:bg-amber-500/20 dark:text-amber-100">
        Empate 🫱🏽‍🫲🏻
      </div>
    );
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-100/80 p-4 text-center text-base font-bold text-amber-800 dark:border-amber-300/30 dark:bg-amber-500/20 dark:text-amber-100">
      Ganador: {USER_LABELS[winner]} 🏆
    </div>
  );
};
