import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

// What went wrong after pressing a button, and what to do now
export const ErrorText = ({ children }: { children: ReactNode }) => (
  <p
    role="alert"
    className="flex animate-rise-in gap-2 text-[15px] leading-snug font-semibold text-error"
  >
    <TriangleAlert aria-hidden="true" className="mt-px size-4.5 shrink-0" />
    <span className="min-w-0 wrap-anywhere">{children}</span>
  </p>
);
