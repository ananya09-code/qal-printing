import { type MouseEvent, type PointerEvent, useRef } from "react";

const MIN_SWIPE_DISTANCE = 45;

// Spread the returned handlers on the element that should react to swipes.
export function useSwipe(onSwipe: (direction: 1 | -1) => void) {
  const startX = useRef<number | null>(null);
  const hasSwiped = useRef(false);

  return {
    onPointerDown(event: PointerEvent) {
      startX.current = event.clientX;
      hasSwiped.current = false;
    },
    onPointerUp(event: PointerEvent) {
      if (startX.current === null) return;
      const distance = event.clientX - startX.current;
      startX.current = null;
      if (Math.abs(distance) < MIN_SWIPE_DISTANCE) return;

      hasSwiped.current = true;
      onSwipe(distance < 0 ? 1 : -1);
    },
    onPointerCancel() {
      startX.current = null;
    },
    // Letting go of a swipe also clicks the button under it, so skip that click.
    onClickCapture(event: MouseEvent) {
      const isFromKeyboard = event.detail === 0;
      if (hasSwiped.current && !isFromKeyboard) event.stopPropagation();
      hasSwiped.current = false;
    },
  };
}
