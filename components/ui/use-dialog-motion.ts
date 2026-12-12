import { useEffect, useState, type RefObject } from 'react';

/**
 * Opens a native <dialog> and keeps it on screen until its exit animation has finished.
 * `rendered` stays true during that time; `closing` picks the exit animation.
 */
export function useDialogMotion(ref: RefObject<HTMLDialogElement | null>, open: boolean) {
  const [rendered, setRendered] = useState(open);
  if (open && !rendered) setRendered(true);
  const closing = rendered && !open;

  useEffect(() => {
    const el = ref.current;
    if (open && el && !el.open) el.showModal();
  }, [ref, open]);

  useEffect(() => {
    const el = ref.current;
    if (!closing || !el) return;
    let stale = false;
    // A looping animation (a skeleton) never finishes, so it must not be waited for.
    const running = el
      .getAnimations({ subtree: true })
      .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity);
    void Promise.allSettled(running.map((a) => a.finished)).then(() => {
      if (stale) return;
      el.close();
      setRendered(false);
    });
    return () => {
      stale = true;
    };
  }, [ref, closing]);

  return { rendered, closing };
}
