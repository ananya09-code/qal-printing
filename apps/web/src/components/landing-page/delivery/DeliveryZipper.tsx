import zipperSlider from "../../../assets/landing-page/zipper-slider.svg";
import { ZipperSide } from "./ZipperSide";

// Reads --progress (0 to 1), which useDeliveryProgress sets.
// The zipper is drawn from left to right. Phones turn it to run downwards.
export function DeliveryZipper() {
  return (
    <div
      aria-hidden="true"
      className="always-dark @container-size absolute inset-y-15 -left-2.5 w-11 md:relative md:inset-y-0 md:left-0 md:col-span-full md:h-16 md:w-auto"
    >
      <div className="@container-size absolute top-0 left-full h-11 w-[100cqh] origin-top-left rotate-90 [--gap:8px] [--slider:calc(var(--progress)*100cqw)] md:left-0 md:h-16 md:w-full md:rotate-0 md:[--gap:12px]">
        <div className="absolute inset-0 overflow-hidden rounded-sm">
          <ZipperSide className="top-0" />
          <ZipperSide className="bottom-0 -scale-y-100 [--shift:6px]" />
        </div>
        <img
          src={zipperSlider}
          alt=""
          className="absolute top-1/2 left-(--slider) h-11 max-w-none -translate-x-1/4 -translate-y-1/2 md:h-14"
        />
      </div>
    </div>
  );
}
