import { CloudAlert } from "lucide-react";
import { useT } from "../lib/language";
import { buttonStyles } from "./buttonStyles";
import { EmptyState } from "./EmptyState";

type LoadErrorProps = { text: string; onRetry: () => void };

// Takes the place of one part of a page that could not load
export function LoadError({ text, onRetry }: LoadErrorProps) {
  const t = useT();

  return (
    <div role="alert">
      <EmptyState
        picture={
          <CloudAlert
            aria-hidden="true"
            size={52}
            strokeWidth={1.5}
            className="text-error"
          />
        }
        title={text}
        actions={
          <button
            type="button"
            onClick={onRetry}
            className={`${buttonStyles.gold} min-h-12.5 px-5.5`}
          >
            {t("Try again")}
          </button>
        }
      />
    </div>
  );
}
