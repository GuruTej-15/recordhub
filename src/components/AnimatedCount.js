"use client";

import { useEffect, useState } from "react";

export default function AnimatedCount({ value, duration = 1400, className = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let frameId;
    const start = performance.now();

    const tick = (time) => {
      const elapsed = time - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - (1 - progress) ** 3;

      setCount(Math.round(value * eased));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [duration, value]);

  return <span className={className}>{count}</span>;
}
