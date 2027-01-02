const base =
  "inline-flex items-center justify-center rounded-md border-2 text-center leading-tight font-bold transition-transform active:scale-96";

// Colors only. Add the height, padding and text size where you use them.
export const buttonStyles = {
  gold: `${base} always-dark border-gold bg-gold text-ink hover:border-gold-light hover:bg-gold-light`,
  outline: `${base} border-paper bg-ink text-paper hover:bg-paper hover:text-ink`,
  danger: `${base} border-error bg-ink text-error hover:bg-error hover:text-ink`,
  ink: `${base} border-ink bg-ink text-paper hover:border-ink-light hover:bg-ink-light`,
  inkOutline: `${base} border-ink text-ink hover:bg-ink hover:text-paper`,
};
