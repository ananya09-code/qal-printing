import type { ReactNode } from "react";
import { DrawnCheck } from "./DrawnCheck";

// Says that something has worked, such as "Saved."
export const DoneText = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center gap-2 font-semibold">
    <DrawnCheck className="size-5.5" />
    {children}
  </span>
);
