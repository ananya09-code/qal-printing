import graffiti from "../../../assets/landing-page/graffiti.svg?no-inline";
import { graffitiDrawings } from "./graffitiDrawings";
import { useGraffitiMotion } from "./useGraffitiMotion";

const colors = {
  gray: "text-[#6b717e]",
  silver: "text-[#a3a6ad]",
  gold: "text-[#bb9650]",
};

export function GraffitiBackground() {
  const wallRef = useGraffitiMotion();

  return (
    <div ref={wallRef} aria-hidden="true" className="absolute inset-0">
      {graffitiDrawings.map(({ drawing, left, top, turn, color }, index) => (
        <div
          key={index}
          className={`absolute -m-[21px] size-[42px] max-md:nth-[4n]:hidden md:-m-[31px] md:size-[62px] ${colors[color]}`}
          style={{ left: `${left}%`, top: `${top}%` }}
        >
          <svg
            viewBox="-110 -110 220 220"
            className="size-full overflow-visible"
            style={{ rotate: `${turn}deg` }}
          >
            <use href={`${graffiti}#${drawing}`} />
          </svg>
        </div>
      ))}
    </div>
  );
}
