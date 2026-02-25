import React, { useEffect, useState } from "react";

interface Props {
  points: number;
}

export const PointsCounter: React.FC<Props> = ({ points }) => {
  const [display, setDisplay] = useState(points);

  useEffect(() => {
    const timeout = setTimeout(() => setDisplay(points), 300);
    return () => clearTimeout(timeout);
  }, [points]);

  return (
    <div className="flex items-center gap-2 text-xl font-bold mb-4">
      <span className="text-yellow-400 text-3xl">⭐</span>
      <span className="text-2xl transition-all">{display}</span>
      <span className="text-base text-gray-500">Puntos hoy</span>
    </div>
  );
};
