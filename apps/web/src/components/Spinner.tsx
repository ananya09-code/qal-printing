import { LoaderCircle } from "lucide-react";

// Turns while something is busy. The words beside it say what.
export const Spinner = ({ className = "mr-2 size-[1.1em]" }) => (
  <LoaderCircle
    aria-hidden="true"
    className={`shrink-0 animate-spin ${className}`}
  />
);
