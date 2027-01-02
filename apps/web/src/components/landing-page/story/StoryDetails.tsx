import { Link } from "@tanstack/react-router";
import { useFormatPrice } from "../../../lib/formatPrice";
import { shirtImage } from "../../../lib/shirtImage";
import { buttonStyles } from "../../buttonStyles";
import type { Story } from "./stories";
import { useT } from "../../../lib/language";
import { useShirtName } from "../../../lib/shirtText";

const buttonSize = "min-h-12.5 px-5.5";

type StoryDetailsProps = {
  stories: Story[];
  story: Story;
  onPickStory: (index: number) => void;
};

export function StoryDetails(props: StoryDetailsProps) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const shirtName = useShirtName();
  const { stories, story, onPickStory } = props;

  return (
    <div className="grid gap-4 lg:gap-5 lg:self-end lg:pb-5">
      <p className="text-xl">
        <b lang="am">{story.amharicWord}</b> {t(story.meaning)}
      </p>

      <div
        role="group"
        aria-label={t("Pick a story")}
        className="grid grid-cols-6 gap-1.5 lg:grid-cols-3 lg:gap-2"
      >
        {stories.map((option, index) => (
          <button
            key={option.shirt.id}
            type="button"
            onClick={() => onPickStory(index)}
            aria-label={shirtName(option.shirt)}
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
        {t("Heavy cotton, drop shoulders, small to XXL.")}{" "}
        <b>
          {t("{price} with your print.", {
            price: formatPrice(story.shirt.priceEtb),
          })}
        </b>
      </p>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/shirts/$slug"
          params={{ slug: story.shirt.slug }}
          className={`${buttonStyles.ink} ${buttonSize}`}
        >
          {t("See this shirt")}
        </Link>
        <Link
          to="/create"
          className={`${buttonStyles.inkOutline} ${buttonSize}`}
        >
          {t("Tell your own")}
        </Link>
      </div>
    </div>
  );
}
