import minibus from "../../../assets/landing-page/minibus.svg";

const road =
  "absolute inset-y-0 left-4 w-1 md:inset-x-0 md:top-13.5 md:h-1 md:w-auto";

// Reads --progress (0 to 1), which useDeliveryProgress sets.
export function DeliveryRoad() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-y-15 left-0 w-9 md:relative md:inset-y-0 md:col-span-full md:h-16 md:w-auto"
    >
      <div className={`${road} bg-[#363b45]`} />
      <div
        className={`${road} origin-top-left scale-y-(--progress) bg-gold md:scale-x-(--progress) md:scale-y-100`}
      />
      <img
        src={minibus}
        alt=""
        className="absolute top-[calc(var(--progress)*100%)] left-4.5 -mt-[19px] -ml-[25px] w-12.5 max-w-none md:top-0 md:left-[calc(var(--progress)*100%)] md:-mt-[9px] md:-ml-12 md:w-24"
      />
    </div>
  );
}
