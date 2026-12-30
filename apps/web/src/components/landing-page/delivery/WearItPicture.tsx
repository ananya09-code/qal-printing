import hanger from "../../../assets/landing-page/hanger.svg";
import { prints } from "../../../lib/prints";

export function WearItPicture() {
  return (
    <div className="size-full bg-paper">
      <img src={hanger} alt="" className="absolute top-[3%] left-1/4 w-1/2" />
      <div className="absolute top-[12%] left-[12%] aspect-5/6 w-[76%]">
        <img src={prints.addisAbaba.image} alt="" loading="lazy" />
        <span className="absolute top-[62%] right-[19%] rotate-9 border border-ink bg-gold px-[2cqw] py-[2.5cqw] text-[5cqw] leading-normal font-black text-ink">
          QAL
        </span>
      </div>
    </div>
  );
}
