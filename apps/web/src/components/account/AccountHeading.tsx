import type { ReactNode } from "react";

export function AccountHeading({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-[32px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
      {children}
    </h1>
  );
}
