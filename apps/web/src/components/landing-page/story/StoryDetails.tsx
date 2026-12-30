import { studioLink } from "../../../lib/prints";
import { buttonStyles } from "../../buttonStyles";
import { type Story, stories } from "./stories";

const buttonSize = "min-h-12.5 px-5.5";

type StoryDetailsProps = {
  story: Story;
  onPickStory: (index: number) => void;
};

export function StoryDetails({ story, onPickStory }: StoryDetailsProps) {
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
            key={option.print.id}
            type="button"
            onClick={() => onPickStory(index)}
            aria-label={option.print.name}
            aria-pressed={option === story}
            className="min-h-11 rounded-md bg-[#c39f56] p-1.25 transition-colors duration-200 aria-pressed:bg-ink"
          >
            <img
              src={option.print.image}
              alt=""
              loading="lazy"
              className="pointer-events-none"
            />
          </button>
        ))}
      </div>

      <p>
        Heavy cotton, drop shoulders, small to XXL. <b>1,200 ETB</b> with your
        print.
      </p>

      <div className="flex flex-wrap gap-3">
        <a
          href={studioLink(story.print)}
          className={`${buttonStyles.ink} ${buttonSize}`}
        >
          Use this print
        </a>
        <a
          href="/create"
          className={`${buttonStyles.inkOutline} ${buttonSize}`}
        >
          Tell your own
        </a>
      </div>
    </div>
  );
}
