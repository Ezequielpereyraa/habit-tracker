import React from "react";
import confetti from "canvas-confetti";

interface ConfettiProps {
  variant: "small" | "big" | null;
  burstKey: number;
}

export const Confetti: React.FC<ConfettiProps> = ({ variant, burstKey }) => {
  React.useEffect(() => {
    if (!variant || !burstKey) return;

    if (variant === "small") {
      confetti({
        particleCount: 45,
        spread: 70,
        startVelocity: 26,
        scalar: 0.75,
        origin: { y: 0.7 },
      });
      return;
    }

    confetti({
      particleCount: 140,
      spread: 95,
      startVelocity: 42,
      scalar: 1.05,
      origin: { y: 0.62 },
    });
    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 130,
        startVelocity: 38,
        scalar: 0.95,
        origin: { x: 0.2, y: 0.6 },
      });
      confetti({
        particleCount: 100,
        spread: 130,
        startVelocity: 38,
        scalar: 0.95,
        origin: { x: 0.8, y: 0.6 },
      });
    }, 120);
  }, [variant, burstKey]);

  return null;
};
