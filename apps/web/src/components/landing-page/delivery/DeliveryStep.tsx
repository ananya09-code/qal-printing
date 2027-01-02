import type { ReactNode } from "react";

type DeliveryStepProps = {
  title: string;
  text: string;
  picture: ReactNode;
  isReached: boolean;
};

export function DeliveryStep(props: DeliveryStepProps) {
  const { title, text, picture, isReached } = props;

  return (
    <div className="grid grid-cols-[132px_minmax(0,1fr)] items-center gap-4.5 md:grid-cols-1 md:content-start md:gap-5">
      <div
        aria-hidden="true"
        className={`always-dark @container relative aspect-square overflow-hidden rounded-md transition duration-500 ${isReached ? "" : "translate-y-2.5 brightness-75"}`}
      >
        {picture}
      </div>
      <div className="text-backdrop">
        <h3 className="pb-1 text-lg leading-[1.3] font-black font-stretch-expanded tracking-[-0.02em] uppercase md:pb-1.5 md:text-[25px]">
          {title}
        </h3>
        <p className="text-pretty text-muted">{text}</p>
      </div>
    </div>
  );
}
