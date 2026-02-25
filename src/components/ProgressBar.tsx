import React from "react";

interface Props {
  completed: number;
  total: number;
}

export const ProgressBar: React.FC<Props> = ({ completed, total }) => (
  <div className="w-full bg-gray-200 rounded-full h-6 mb-4 relative">
    <div className="bg-green-400 h-6 rounded-full transition-all" style={{ width: `${(completed / total) * 100}%` }} />
    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-sm font-bold">
      {completed}/{total} completadas
    </span>
  </div>
);
