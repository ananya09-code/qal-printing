import { useEffect, useEffectEvent } from "react";

// Calls onFrame before every screen refresh with the seconds since the last one.
export function useAnimationFrame(onFrame: (seconds: number) => void) {
  const handleFrame = useEffectEvent(onFrame);

  useEffect(() => {
    let lastTime = performance.now();
    let frameId = requestAnimationFrame(loop);

    function loop(time: number) {
      // The limit stops a big jump after the tab was in the background.
      handleFrame(Math.min(0.05, (time - lastTime) / 1000));
      lastTime = time;
      frameId = requestAnimationFrame(loop);
    }

    return () => cancelAnimationFrame(frameId);
  }, []);
}
