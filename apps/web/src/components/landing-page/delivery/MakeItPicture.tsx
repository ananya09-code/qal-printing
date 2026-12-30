import { prints } from "../../../lib/prints";

const corners = [
  "top-0 left-0",
  "top-0 left-full",
  "top-full left-0",
  "top-full left-full",
];

// A print selected in the studio, with a handle on each corner.
export function MakeItPicture() {
  return (
    <div className="size-full bg-gold">
      <div className="absolute top-[4%] left-[12%] aspect-5/6 w-[76%]">
        <img src={prints.unseen.image} alt="" loading="lazy" />
        <div className="absolute top-1/4 left-[23%] h-[53%] w-[54%] border-[max(1.5px,0.8cqw)] border-ink">
          {corners.map((corner) => (
            <span
              key={corner}
              className={`absolute -m-[2.5cqw] size-[5cqw] border-[max(1.5px,0.8cqw)] border-ink bg-paper ${corner}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
