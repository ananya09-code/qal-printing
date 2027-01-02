import type { ReactNode } from "react";
import goldWall from "../../assets/gold-wall.webp";
import { ShirtPhoto } from "../ShirtPhoto";
import { TibebStrip } from "../TibebStrip";
import { useT } from "../../lib/language";

type SignInLayoutProps = { title: string; children: ReactNode };

// A form beside a shirt on the gold wall. Phones only show the form.
export function SignInLayout({ title, children }: SignInLayoutProps) {
  const t = useT();
  return (
    <main>
      <div className="grid md:min-h-160 md:grid-cols-2">
        <div
          className="hidden items-center justify-center bg-size-[100%_100%] px-[12%] pt-27.5 pb-35 md:order-2 md:flex"
          style={{ backgroundImage: `url(${goldWall})` }}
        >
          <ShirtPhoto
            slug="gigi"
            alt={t("Black oversized tee with the Gigi print")}
          />
        </div>

        <div className="mx-auto w-full space-y-5 px-5 pt-7 pb-14 md:max-w-130 md:self-center md:px-10 md:py-15">
          <h1 className="text-4xl leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase md:text-[56px]">
            {title}
          </h1>
          {children}
        </div>
      </div>
      <TibebStrip height="h-8 md:h-11" />
    </main>
  );
}
