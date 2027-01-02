import blankWhiteShirt from "../../../assets/shirts/blank-white.webp";
import { useT } from "../../../lib/language";

export function BlankShirt() {
  const t = useT();
  return (
    <div className="pointer-events-none @container relative aspect-5/6">
      <img src={blankWhiteShirt} alt="" className="size-full" />
      <div className="absolute inset-x-1/4 top-[26%] flex h-[46%] -rotate-4 items-center justify-center rounded-[3cqw] border-[0.9cqw] border-dashed border-ink text-center font-tag text-[14cqw] leading-none text-ink">
        {t("your art here")}
      </div>
    </div>
  );
}
