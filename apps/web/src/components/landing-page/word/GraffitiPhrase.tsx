import type { Ref } from "react";
import darkPlaque from "../../../assets/landing-page/dark-plaque.webp";
import { useT } from "../../../lib/language";

const phrases = [
  "LOUD",
  "be real",
  "NO LIMITS",
  "GOOD NEWS",
  "I MADE IT",
  "try me",
  "NOT TODAY",
  "MY TURN",
];

export const findPhrase = (number: number) => phrases[number % phrases.length]!;

const bigText = "text-[18cqw] md:text-[min(12.5cqw,170px)]";
const mediumText = "text-[13.2cqw] md:text-[min(9cqw,122px)]";

// The phrases take turns with these four graffiti styles.
const graffitiStyles = [
  `${bigText} font-bubble text-gold drop-shadow-[0.05em_0.06em_0_var(--color-paper)] [-webkit-text-stroke:0.12em_var(--color-ink)] [paint-order:stroke_fill]`,
  `${bigText} font-tag text-paper`,
  `${mediumText} font-drip text-gold-light`,
  `${mediumText} font-spray text-paper`,
];

type GraffitiPhraseProps = {
  ref: Ref<HTMLButtonElement>;
  number: number;
  onClick: () => void;
};

export function GraffitiPhrase({ ref, number, onClick }: GraffitiPhraseProps) {
  const t = useT();
  const phrase = t(findPhrase(number));
  const graffitiStyle = graffitiStyles[number % graffitiStyles.length];
  const tilt = number % 2 ? "[--pop-from:-9deg]" : "[--pop-from:9deg]";

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={`${phrase}. ${t("Tap for another one")}`}
      className="always-dark group relative flex h-[54cqw] w-full items-center justify-center md:h-[min(37cqw,470px)]"
    >
      <img
        src={darkPlaque}
        alt=""
        className="absolute top-1/2 left-1/2 -z-1 aspect-16/7 w-[118cqw] md:w-[min(85cqw,1040px)] max-w-none -translate-1/2 transition-transform duration-400 ease-out group-hover:scale-105 group-hover:-rotate-2"
      />
      {/* A new key makes React replace the text, which replays the animation. */}
      <span
        key={number}
        className={`relative max-w-full leading-[0.86] ${graffitiStyle} ${tilt} ${number > 0 ? "animate-pop-in" : ""}`}
      >
        {phrase}
      </span>
    </button>
  );
}
