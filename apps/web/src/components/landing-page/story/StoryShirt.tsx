import { shirtImage } from "../../../lib/shirtImage";
import type { Story } from "./stories";
import { useT } from "../../../lib/language";

type StoryShirtProps = {
  story: Story;
  direction: number;
  onClick: () => void;
};

export function StoryShirt({ story, direction, onClick }: StoryShirtProps) {
  const t = useT();
  const flipFrom =
    direction > 0 ? "[--flip-from:88deg]" : "[--flip-from:-88deg]";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${t(story.line)} ${t("Tap for the next story")}`}
      className="mx-auto w-full max-w-100 transition-transform duration-250 ease-out perspective-[1100px] hover:scale-103 hover:-rotate-2 lg:max-w-none"
    >
      <img
        key={story.shirt.id}
        src={shirtImage(story.shirt).image}
        alt=""
        loading="lazy"
        className={`pointer-events-none aspect-5/6 w-full object-contain ${direction === 0 ? "" : `animate-flip-in ${flipFrom}`}`}
      />
    </button>
  );
}
