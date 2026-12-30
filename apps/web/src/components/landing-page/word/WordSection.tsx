import { useEffect, useRef, useState } from "react";
import { useIsOnScreen } from "../../../hooks/useIsOnScreen";
import { prefersReducedMotion } from "../../../lib/prefersReducedMotion";
import { buttonStyles } from "../../buttonStyles";
import { SectionHeading } from "../SectionHeading";
import { FadeInWords } from "./FadeInWords";
import { GraffitiPhrase } from "./GraffitiPhrase";

const FIRST_WAIT = 3000;
const NORMAL_WAIT = 2600;
const WAIT_AFTER_TAP = 6000;

export function WordSection({ isMoving }: { isMoving: boolean }) {
  const [phrase, setPhrase] = useState({ number: 0, wait: FIRST_WAIT });
  const phraseRef = useRef<HTMLButtonElement>(null);
  const isOnScreen = useIsOnScreen(phraseRef);

  function showNextPhrase(wait: number) {
    setPhrase((current) => ({ number: current.number + 1, wait }));
  }

  useEffect(() => {
    if (!isMoving || !isOnScreen || prefersReducedMotion()) return;
    const timer = setTimeout(() => showNextPhrase(NORMAL_WAIT), phrase.wait);
    return () => clearTimeout(timer);
  }, [phrase, isMoving, isOnScreen]);

  return (
    <section className="relative isolate py-18 text-center md:py-30">
      <div className="page-width flex flex-col items-center gap-5">
        <SectionHeading>Qal means word.</SectionHeading>
        <p className="text-backdrop text-xl font-semibold">
          The best shirt is the one that says
        </p>
      </div>

      <GraffitiPhrase
        ref={phraseRef}
        number={phrase.number}
        onClick={() => showNextPhrase(WAIT_AFTER_TAP)}
      />

      <div className="page-width flex flex-col items-center gap-5.5">
        <button
          type="button"
          onClick={() => showNextPhrase(WAIT_AFTER_TAP)}
          className={`${buttonStyles.outline} min-h-11 px-4 text-[15px]`}
        >
          Say something else
        </button>
        <FadeInWords text="We make a good oversized blank and give you the tools to put your own voice on it." />
      </div>
    </section>
  );
}
