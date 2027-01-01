import { type ReactNode, useRef, useState } from "react";
import { buttonStyles } from "./buttonStyles";
import { Dialog } from "./Dialog";

type Question = {
  title: string;
  text?: ReactNode;
  yes: string;
  no: string;
  // Red, for something that is hard to take back
  isDanger?: boolean;
};

const buttonSize = "min-h-12 flex-1 px-4";

// Asks before something that matters. Put askDialog on the page, then:
// if (await ask({ … })) …
export function useAsk() {
  const [question, setQuestion] = useState<Question | null>(null);
  const answerRef = useRef<(isYes: boolean) => void>(null);

  function ask(asked: Question) {
    setQuestion(asked);
    return new Promise<boolean>((resolve) => {
      answerRef.current = resolve;
    });
  }

  function answer(isYes: boolean) {
    setQuestion(null);
    answerRef.current?.(isYes);
  }

  const askDialog = question && (
    <Dialog title={question.title} onClose={() => answer(false)}>
      {question.text && <div>{question.text}</div>}
      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={() => answer(false)}
          className={`${buttonStyles.outline} ${buttonSize}`}
        >
          {question.no}
        </button>
        <button
          type="button"
          onClick={() => answer(true)}
          className={`${question.isDanger ? buttonStyles.danger : buttonStyles.gold} ${buttonSize}`}
        >
          {question.yes}
        </button>
      </div>
    </Dialog>
  );

  return { ask, askDialog };
}
