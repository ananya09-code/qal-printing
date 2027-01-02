import { Moon, Sun } from "lucide-react";
import { useT } from "../../lib/language";
import { setMode, useMode } from "../../lib/mode";

// Shows the mode you get by pressing it: a sun in the dark, a moon in the light.
export function ModeSwitch({ hasText = false }: { hasText?: boolean }) {
  const isDark = useMode() === "dark";
  const t = useT();
  const Icon = isDark ? Sun : Moon;
  const name = t(isDark ? "White mode" : "Dark mode");

  return (
    <button
      type="button"
      aria-label={name}
      title={name}
      onClick={() => setMode(isDark ? "light" : "dark")}
      className={`flex min-h-11 items-center justify-center gap-1.5 font-semibold hover:text-gold ${hasText ? "text-sm" : "-mx-2.5 min-w-11"}`}
    >
      <Icon size={hasText ? 18 : 22} aria-hidden="true" />
      {hasText && name}
    </button>
  );
}
