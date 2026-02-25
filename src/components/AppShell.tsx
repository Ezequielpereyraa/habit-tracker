import React from "react";
import clsx from "clsx";

interface AppShellProps {
  children: React.ReactNode;
  className?: string;
}

export const AppShell: React.FC<AppShellProps> = ({ children, className }) => (
  <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-indigo-50 via-white to-pink-50 dark:from-slate-950 dark:via-indigo-950 dark:to-fuchsia-950">
    <div className="pointer-events-none absolute -left-16 -top-20 size-80 rounded-full bg-indigo-300 opacity-30 blur-3xl dark:bg-indigo-600" />
    <div className="pointer-events-none absolute -bottom-20 -right-16 size-80 rounded-full bg-pink-300 opacity-30 blur-3xl dark:bg-pink-700" />
    <div className="relative flex min-h-screen items-stretch justify-center p-0 sm:p-4">
      <main
        className={clsx(
          "h-screen w-full space-y-4 border border-black/5 bg-white/80 p-4 shadow-xl backdrop-blur sm:h-[calc(100vh-2rem)] sm:rounded-3xl sm:p-6",
          "sm:max-w-4xl",
          "dark:border-white/10 dark:bg-slate-900/75",
          className,
        )}
      >
        {children}
      </main>
    </div>
  </div>
);
