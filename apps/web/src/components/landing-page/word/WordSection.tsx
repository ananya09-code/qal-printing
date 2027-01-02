import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useIsOnScreen } from "../../../hooks/useIsOnScreen";
import { prefersReducedMotion } from "../../../lib/prefersReducedMotion";
import { buttonStyles } from "../../buttonStyles";
import { SectionHeading } from "../SectionHeading";
import { FadeInWords } from "./FadeInWords";
import { findPhrase, GraffitiPhrase } from "./GraffitiPhrase";
import { useT } from "../../../lib/language";

const FIRST_WAIT = 3000;
const NORMAL_WAIT = 2600;
const WAIT_AFTER_TAP = 6000;

export function WordSection({ isMoving }: { isMoving: boolean }) {
  const t = useT();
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
        <SectionHeading>{t("Qal means word.")}</SectionHeading>
        <p className="text-backdrop text-xl font-semibold">
          {t("The best shirt is the one that says")}
        </p>
      </div>

      <GraffitiPhrase
        ref={phraseRef}
        number={phrase.number}
        onClick={() => showNextPhrase(WAIT_AFTER_TAP)}
      />

      <div className="page-width flex flex-col items-center gap-5.5">
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/create"
            search={{ word: t(findPhrase(phrase.number)) }}
            className={`${buttonStyles.gold} min-h-12.5 px-5.5`}
          >
            {t("Put your word on a shirt")}
          </Link>
          <button
            type="button"
            onClick={() => showNextPhrase(WAIT_AFTER_TAP)}
            className={`${buttonStyles.outline} min-h-12.5 px-5.5`}
          >
            {t("Say something else")}
          </button>
        </div>
        <FadeInWords
          text={t(
            "We make a good oversized blank and give you the tools to put your own voice on it.",
          )}
        />
      </div>
    </section>
  );
}
