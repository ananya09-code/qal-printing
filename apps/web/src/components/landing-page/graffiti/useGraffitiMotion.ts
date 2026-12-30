import { useEffect, useRef } from "react";
import { useAnimationFrame } from "../../../hooks/useAnimationFrame";
import { prefersReducedMotion } from "../../../lib/prefersReducedMotion";
import { graffitiDrawings } from "./graffitiDrawings";

// How fast each drawing moves against the scroll. The drawings take turns.
const SCROLL_SPEEDS = [0.1, -0.14, 0.22, -0.07, 0.3];
const OFF_SCREEN_MARGIN = 160;

type Pointer = { x: number; y: number; isTap: boolean };

// Makes the drawings float with the scroll and jump away from the pointer.
export function useGraffitiMotion() {
  const wallRef = useRef<HTMLDivElement>(null);
  const pointer = usePointer();
  const springs = useRef(
    graffitiDrawings.map(() => ({
      x: 0,
      y: 0,
      turn: 0,
      speedX: 0,
      speedY: 0,
      turnSpeed: 0,
    })),
  );

  useAnimationFrame((seconds) => {
    if (!wallRef.current || prefersReducedMotion()) return;

    const wall = wallRef.current.getBoundingClientRect();
    const screen = window.innerHeight;

    graffitiDrawings.forEach(({ left, top }, index) => {
      const element = wallRef.current?.children[index] as HTMLElement;
      const spring = springs.current[index]!;
      const homeX = wall.left + (left / 100) * wall.width;
      const homeY = wall.top + (top / 100) * wall.height;
      const scrollSpeed = SCROLL_SPEEDS[index % SCROLL_SPEEDS.length]!;
      const floatY = (homeY - screen / 2) * scrollSpeed;

      const y = homeY + floatY;
      if (y < -OFF_SCREEN_MARGIN || y > screen + OFF_SCREEN_MARGIN) return;

      if (pointer.current) {
        const { isTap } = pointer.current;
        const awayX = homeX + spring.x - pointer.current.x;
        const awayY = y + spring.y - pointer.current.y;
        const distance = Math.hypot(awayX, awayY) || 1;
        const reach = isTap ? 260 : 130;

        if (distance < reach) {
          const strength = isTap ? 900 : 2600 * seconds;
          const push = (1 - distance / reach) * strength;
          spring.speedX += (awayX / distance) * push;
          spring.speedY += (awayY / distance) * push;
          spring.turnSpeed += Math.sign(awayX) * push * 0.9;
        }
      }

      // Pull the drawing back home, and slow it down a little.
      const slowdown = Math.exp(-seconds * 4.2);
      spring.speedX = (spring.speedX - spring.x * 46 * seconds) * slowdown;
      spring.speedY = (spring.speedY - spring.y * 46 * seconds) * slowdown;
      spring.turnSpeed =
        (spring.turnSpeed - spring.turn * 30 * seconds) * slowdown;
      spring.x += spring.speedX * seconds;
      spring.y += spring.speedY * seconds;
      spring.turn += spring.turnSpeed * seconds;

      element.style.transform = `translate(${spring.x}px, ${floatY + spring.y}px) rotate(${spring.turn + floatY * 0.12}deg)`;
    });

    // A tap pushes the drawings once.
    if (pointer.current?.isTap) pointer.current.isTap = false;
  });

  return wallRef;
}

function usePointer() {
  const pointer = useRef<Pointer | null>(null);

  useEffect(() => {
    const track = (event: PointerEvent) => {
      pointer.current = {
        x: event.clientX,
        y: event.clientY,
        isTap: event.type === "pointerdown",
      };
    };
    const forget = () => {
      pointer.current = null;
    };
    // A finger that is lifted is no longer on the page, but a mouse still is.
    const lift = (event: PointerEvent) => {
      if (event.pointerType === "touch") forget();
    };

    window.addEventListener("pointermove", track);
    window.addEventListener("pointerdown", track);
    window.addEventListener("pointerup", lift);
    window.addEventListener("pointercancel", forget);
    document.documentElement.addEventListener("pointerleave", forget);
    return () => {
      window.removeEventListener("pointermove", track);
      window.removeEventListener("pointerdown", track);
      window.removeEventListener("pointerup", lift);
      window.removeEventListener("pointercancel", forget);
      document.documentElement.removeEventListener("pointerleave", forget);
    };
  }, []);

  return pointer;
}
