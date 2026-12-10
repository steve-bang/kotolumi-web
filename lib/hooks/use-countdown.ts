'use client';
import { useCallback, useEffect, useState } from 'react';

/**
 * Counts down to a deadline, ticking once a second only while it runs.
 * `initialDeadline` (epoch ms, 0 for none) is read once; `start(ms)` sets a new deadline;
 * `remainingMs` is 0 when idle or finished.
 */
export function useCountdown(initialDeadline: () => number = () => 0) {
  // Reading the clock in an initializer is fine: it runs once, not on every render.
  const [deadline, setDeadline] = useState(initialDeadline);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (deadline <= Date.now()) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= deadline) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  const start = useCallback((ms: number) => {
    const t = Date.now();
    setNow(t);
    setDeadline(t + ms);
  }, []);

  return { remainingMs: Math.max(0, deadline - now), start };
}
