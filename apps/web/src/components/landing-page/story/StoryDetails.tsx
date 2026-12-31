import { Link } from "@tanstack/react-router";
import { formatPrice } from "../../../lib/formatPrice";
import { shirtImage } from "../../../lib/shirtImage";
import { buttonStyles } from "../../buttonStyles";
import type { Story } from "./stories";

const buttonSize = "min-h-12.5 px-5.5";

type StoryDetailsProps = {
  stories: Story[];
  story: Story;
  onPickStory: (index: number) => void;
};

export function StoryDetails(props: StoryDetailsProps) {
  const { stories, story, onPickStory } = props;

  return (
    <div className="grid gap-4 lg:gap-5 lg:self-end lg:pb-5">
      <p className="text-xl">
        <b lang="am">{story.amharicWord}</b> means {story.meaning}.
      </p>

      <div
        role="group"
        aria-label="Pick a story"
        className="grid grid-cols-6 gap-1.5 lg:grid-cols-3 lg:gap-2"
      >
        {stories.map((option, index) => (
          <button
            key={option.shirt.id}
            type="button"
            onClick={() => onPickStory(index)}
            aria-label={option.shirt.name}
            aria-pressed={option === story}
            className="min-h-11 rounded-md bg-[#c39f56] p-1.25 transition-colors duration-200 aria-pressed:bg-ink"
          >
            <img
              src={shirtImage(option.shirt).image}
              alt=""
              loading="lazy"
              className="pointer-events-none aspect-5/6 w-full object-contain"
            />
          </button>
        ))}
      </div>

      <p>
        Heavy cotton, drop shoulders, small to XXL.{" "}
        <b>{formatPrice(story.shirt.priceEtb)}</b> with your print.
      </p>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/shirts/$slug"
          params={{ slug: story.shirt.slug }}
          className={`${buttonStyles.ink} ${buttonSize}`}
        >
          Use this print
        </Link>
        <Link
          to="/create"
          className={`${buttonStyles.inkOutline} ${buttonSize}`}
        >
          Tell your own
        </Link>
      </div>
    </div>
  );
}
