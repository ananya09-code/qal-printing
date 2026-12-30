import type { ReactNode } from "react";

export function AdminHeading({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-[28px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase md:text-[38px]">
      {children}
    </h1>
  );
}
