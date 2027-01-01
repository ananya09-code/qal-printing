import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useT } from "../lib/language";
import { buttonStyles } from "./buttonStyles";

const buttonSize = "min-h-12.5 px-5.5";

type MessagePageProps = { title: string; children?: ReactNode };

// A whole page that says one thing and always shows a way on
export function MessagePage({ title, children }: MessagePageProps) {
  const t = useT();

  return (
    <main className="page-width space-y-5 py-16 md:py-24">
      <h1 className="text-[40px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] text-balance uppercase md:text-[64px]">
        {title}
      </h1>
      {children && <div className="max-w-140 text-lg">{children}</div>}
      <div className="flex flex-wrap gap-3">
        <Link to="/shirts" className={`${buttonStyles.gold} ${buttonSize}`}>
          {t("Go to the shop")}
        </Link>
        <Link to="/" className={`${buttonStyles.outline} ${buttonSize}`}>
          {t("Go home")}
        </Link>
      </div>
    </main>
  );
}
