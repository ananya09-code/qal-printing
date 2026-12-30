import blankBlackShirt from "../../../assets/shirts/blank-black.webp";
import { prints } from "../../../lib/prints";

// The press moves down over a blank shirt and leaves the print behind it.
export function PrintItPicture() {
  return (
    <div className="size-full bg-gold">
      <div className="absolute top-[4%] left-[12%] aspect-5/6 w-[76%]">
        <img src={blankBlackShirt} alt="" loading="lazy" />
        <img
          src={prints.lion.image}
          alt=""
          loading="lazy"
          className="absolute inset-0 animate-ink-in"
        />
      </div>
      <div className="absolute inset-x-[6%] top-[-3%] h-[13%] animate-press-down rounded-[1cqw] bg-ink shadow-[inset_0_-2cqw_0_var(--color-paper)]" />
    </div>
  );
}
