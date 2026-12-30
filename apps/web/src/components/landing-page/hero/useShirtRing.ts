import { type PointerEvent, useRef, useState } from "react";
import { useAnimationFrame } from "../../../hooks/useAnimationFrame";
import { prefersReducedMotion } from "../../../lib/prefersReducedMotion";

const DRIFT_SPEED = 6; // degrees per second
const MAX_THROW_SPEED = 160; // degrees per second
const DRAG_START_DISTANCE = 6; // pixels; anything shorter is a tap
const OPENING_HOLD = 2.5; // seconds the first shirt stays in front
const TAP_HOLD = 5; // seconds a tapped shirt stays in front

type Drag = {
  startX: number;
  startRotation: number;
  lastX: number;
  lastTime: number;
  shirt: number | null;
  hasMoved: boolean;
};

type ShirtRingOptions = {
  degreesBetweenShirts: number;
  isMoving: boolean;
  onShirtTap: (index: number) => void;
};

// Turns the ring. It drifts, follows the scroll, and can be dragged or tapped.
export function useShirtRing(options: ShirtRingOptions) {
  const { degreesBetweenShirts, isMoving, onShirtTap } = options;
  const bandRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [frontShirt, setFrontShirt] = useState<number | null>(0);

  // These change on every frame, so they are refs and not state.
  const rotation = useRef(0);
  const throwSpeed = useRef(0);
  const targetRotation = useRef<number | null>(0);
  const holdSeconds = useRef(OPENING_HOLD);
  const lastBandTop = useRef<number | null>(null);
  const drag = useRef<Drag | null>(null);

  useAnimationFrame((seconds) => {
    if (!bandRef.current || !ringRef.current) return;

    const band = bandRef.current.getBoundingClientRect();
    const scrolled = band.top - (lastBandTop.current ?? band.top);
    lastBandTop.current = band.top;
    if (band.bottom < 0 || band.top > window.innerHeight) return;

    if (targetRotation.current !== null) {
      holdSeconds.current -= seconds;
      if (holdSeconds.current <= 0) releaseFrontShirt();
    }
    if (!drag.current?.hasMoved) turnByItself(seconds, scrolled);

    ringRef.current.style.transform = `translateZ(calc(var(--ring-size) * 0.4)) rotateY(${rotation.current}deg)`;
    hideShirtsBehindUs(ringRef.current);
  });

  function turnByItself(seconds: number, scrolled: number) {
    const isCalm = prefersReducedMotion();

    if (targetRotation.current !== null) {
      const step = isCalm ? 1 : 1 - Math.exp(-seconds * 6);
      rotation.current += (targetRotation.current - rotation.current) * step;
      return;
    }

    if (!isCalm) {
      if (isMoving) rotation.current += DRIFT_SPEED * seconds;
      rotation.current -= clamp(scrolled, 40) * 0.05;
    }
    rotation.current += throwSpeed.current * seconds;
    throwSpeed.current *= Math.exp(-seconds * 2.6);
  }

  function hideShirtsBehindUs(ring: HTMLElement) {
    Array.from(ring.children).forEach((shirt, index) => {
      const angle = shortestTurn(
        rotation.current - index * degreesBetweenShirts,
      );
      (shirt as HTMLElement).style.visibility =
        Math.abs(angle) > 98 ? "hidden" : "visible";
    });
  }

  function bringToFront(index: number) {
    const turn = shortestTurn(index * degreesBetweenShirts - rotation.current);
    targetRotation.current = rotation.current + turn;
    holdSeconds.current = TAP_HOLD;
    throwSpeed.current = 0;
    setFrontShirt(index);
  }

  function releaseFrontShirt() {
    targetRotation.current = null;
    setFrontShirt(null);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    const pressed = event.target as HTMLElement;
    if (event.button !== 0 || pressed.closest("button")) return;

    const shirt = pressed.closest<HTMLElement>("[data-shirt]");
    event.currentTarget.setPointerCapture(event.pointerId);
    throwSpeed.current = 0;
    drag.current = {
      startX: event.clientX,
      startRotation: rotation.current,
      lastX: event.clientX,
      lastTime: performance.now(),
      shirt: shirt ? Number(shirt.dataset.shirt) : null,
      hasMoved: false,
    };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current) return;

    const distance = event.clientX - current.startX;
    if (!current.hasMoved && Math.abs(distance) < DRAG_START_DISTANCE) return;
    if (!current.hasMoved) releaseFrontShirt();
    current.hasMoved = true;

    const degreesPerPixel = 75 / Math.max(520, event.currentTarget.clientWidth);
    rotation.current = current.startRotation - distance * degreesPerPixel;

    // Remember how fast the finger moves, so the ring keeps going after it.
    const time = performance.now();
    const seconds = Math.max(0.008, (time - current.lastTime) / 1000);
    const speed = ((current.lastX - event.clientX) * degreesPerPixel) / seconds;
    throwSpeed.current = clamp(
      throwSpeed.current * 0.6 + speed * 0.4,
      MAX_THROW_SPEED,
    );
    current.lastX = event.clientX;
    current.lastTime = time;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current) return;
    drag.current = null;

    const heldStill = performance.now() - current.lastTime > 90;
    if (heldStill) throwSpeed.current = 0;

    const isTap = event.type === "pointerup" && !current.hasMoved;
    if (isTap && current.shirt !== null) {
      bringToFront(current.shirt);
      onShirtTap(current.shirt);
    }
  }

  return {
    bandRef,
    ringRef,
    frontShirt,
    dragHandlers: {
      onPointerDown: startDrag,
      onPointerMove: moveDrag,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
  };
}

function clamp(value: number, limit: number) {
  return Math.max(-limit, Math.min(limit, value));
}

// Turns any angle into the same angle between -180 and 180.
function shortestTurn(degrees: number) {
  return degrees - 360 * Math.round(degrees / 360);
}
