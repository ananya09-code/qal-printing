import { useRef, useState } from "react";
import { useAnimationFrame } from "../../../hooks/useAnimationFrame";
import { prefersReducedMotion } from "../../../lib/prefersReducedMotion";

// Closes the zipper with the scroll and counts the steps it has reached.
export function useDeliveryProgress(stepCount: number) {
  const tripRef = useRef<HTMLDivElement>(null);
  const [stepsReached, setStepsReached] = useState(stepCount);

  useAnimationFrame(() => {
    const trip = tripRef.current;
    if (!trip || prefersReducedMotion()) return;

    const { top, width, height } = trip.getBoundingClientRect();
    const screen = window.innerHeight;
    const isDesktop = width > height;
    const scrolled = isDesktop
      ? (screen * 0.86 - top) / (screen * 0.6)
      : (screen * 0.66 - top) / height;

    // The slider stops just before both ends of the zipper.
    const progress = 0.04 + Math.max(0, Math.min(1, scrolled)) * 0.92;
    trip.style.setProperty("--progress", progress.toFixed(4));

    const reached = isDesktop
      ? Math.floor((progress - 0.04) / 0.25) + 1
      : Math.floor(progress / 0.27) + 1;
    setStepsReached(reached);
  });

  return { tripRef, stepsReached };
}
