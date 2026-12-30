import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { type Print, studioLink } from "../../../lib/prints";
import { buttonStyles } from "../../buttonStyles";
import { ShirtRing } from "./ShirtRing";

const buttonSize = "min-h-14.5 max-w-65 flex-1 px-3 text-[17px]";

type HeroSectionProps = { isMoving: boolean; onToggleMoving: () => void };

export function HeroSection({ isMoving, onToggleMoving }: HeroSectionProps) {
  const [pickedPrint, setPickedPrint] = useState<Print | null>(null);

  return (
    <section className="relative isolate">
      <h1 className="page-width pt-3 pb-1.5 text-center text-[11.4cqw] leading-[0.98] font-black font-stretch-expanded tracking-[-0.045em] text-balance uppercase md:pt-3.5 md:pb-1 md:text-[min(5.95cqw,76px)] md:whitespace-nowrap">
        <span className="text-backdrop inline-block">Wear what you mean.</span>
      </h1>

      <ShirtRing
        isMoving={isMoving}
        onToggleMoving={onToggleMoving}
        onPickPrint={setPickedPrint}
      />

      <div className="page-width flex justify-center gap-3 pt-2 pb-16 md:gap-4 md:pb-27.5">
        <a href="/create" className={`${buttonStyles.gold} ${buttonSize}`}>
          Design yours
        </a>
        {pickedPrint ? (
          <a
            href={studioLink(pickedPrint)}
            className={`${buttonStyles.outline} ${buttonSize}`}
          >
            Use this print
          </a>
        ) : (
          <Link
            to="/shirts"
            className={`${buttonStyles.outline} ${buttonSize}`}
          >
            Shop the prints
          </Link>
        )}
      </div>
    </section>
  );
}
