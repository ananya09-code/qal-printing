import { useRef } from "react";
import { useAnimationFrame } from "../../../hooks/useAnimationFrame";
import { prefersReducedMotion } from "../../../lib/prefersReducedMotion";

// Lights up the text word by word as it scrolls up the screen.
export function FadeInWords({ text }: { text: string }) {
  const textRef = useRef<HTMLParagraphElement>(null);

  useAnimationFrame(() => {
    if (!textRef.current || prefersReducedMotion()) return;

    const { top } = textRef.current.getBoundingClientRect();
    const screen = window.innerHeight;
    const words = Array.from(textRef.current.children) as HTMLElement[];
    const wordsLit = ((screen * 0.95 - top) / (screen * 0.4)) * words.length;

    words.forEach((word, index) => {
      const opacity = Math.max(0.15, Math.min(1, wordsLit - index));
      word.style.opacity = opacity.toFixed(2);
    });
  });

  return (
    <p
      ref={textRef}
      className="text-backdrop max-w-[34ch] text-[clamp(20px,2.5cqw,30px)] leading-[1.35] font-semibold text-pretty"
    >
      {text.split(" ").map((word, index) => (
        <span key={index}>{word} </span>
      ))}
    </p>
  );
}
