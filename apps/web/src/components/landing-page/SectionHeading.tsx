import type { ReactNode } from "react";

export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-[9.6cqw] leading-[0.96] font-black font-stretch-expanded tracking-[-0.03em] text-balance uppercase md:text-[min(6.2cqw,84px)]">
      <span className="text-backdrop inline-block">{children}</span>
    </h2>
  );
}
