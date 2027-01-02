import hanger from "../../../assets/landing-page/hanger.svg";
import { ShirtPhoto } from "../../ShirtPhoto";
import { useT } from "../../../lib/language";

export function WearItPicture() {
  const t = useT();
  return (
    <div className="size-full bg-paper">
      <img src={hanger} alt="" className="absolute top-[3%] left-1/4 w-1/2" />
      <div className="absolute top-[12%] left-[12%] aspect-5/6 w-[76%]">
        <ShirtPhoto slug="addis-ababa" />
        <span className="absolute top-[62%] right-[19%] rotate-9 border border-ink bg-gold px-[2cqw] py-[2.5cqw] text-[5cqw] leading-normal font-black text-ink">
          {t("QAL")}
        </span>
      </div>
    </div>
  );
}
