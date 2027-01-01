import { type ComponentProps, useState } from "react";
import { useT } from "../lib/language";
import { TextField } from "./TextField";

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, "type">;

// The customer can look at what they typed, so they only type it once.
export function PasswordField(props: PasswordFieldProps) {
  const [isShown, setIsShown] = useState(false);
  const t = useT();

  return (
    <div className="relative">
      <TextField type={isShown ? "text" : "password"} required {...props} />
      <button
        type="button"
        aria-pressed={isShown}
        aria-label={t("Show password")}
        onClick={() => setIsShown(!isShown)}
        className="absolute top-0 right-0 text-[15px] font-semibold underline hover:text-gold"
      >
        {t(isShown ? "Hide" : "Show")}
      </button>
    </div>
  );
}
