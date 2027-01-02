import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import goldWall from "../../../assets/gold-wall.webp";
import { useSwipe } from "../../../hooks/useSwipe";
import { shopShirtsQuery } from "../../../lib/shirts";
import { SectionHeading } from "../SectionHeading";
import { StoryDetails } from "./StoryDetails";
import { StoryShirt } from "./StoryShirt";
import { findStories } from "./stories";
import { useT } from "../../../lib/language";

export function StorySection() {
  const t = useT();
  const { data: shirts = [] } = useQuery(shopShirtsQuery);
  const stories = findStories(shirts);
  const [{ index, direction }, setCurrent] = useState({
    index: 0,
    direction: 0, // 1 is forward, -1 is back, 0 is before the first change
  });
  const story = stories[index];
  const hasChanged = direction !== 0;

  function showStory(newIndex: number) {
    if (newIndex === index) return;
    setCurrent({
      index: (newIndex + stories.length) % stories.length,
      direction: newIndex > index ? 1 : -1,
    });
  }

  const swipeHandlers = useSwipe((step) => showStory(index + step));

  if (!story) return null;

  return (
    <section className="relative isolate pt-18 md:py-30">
      <div className="page-width">
        <SectionHeading>
          {t("Same shirt.")}
          <br />
          {t("Different story.")}
        </SectionHeading>
      </div>

      <div
        {...swipeHandlers}
        className="always-dark relative mt-6.5 touch-pan-y overflow-hidden bg-size-[auto_100%] bg-center bg-no-repeat pt-[32cqw] pb-[44cqw] text-ink md:mt-10 lg:bg-size-[100%_100%] lg:pt-37.5 lg:pb-47.5"
        style={{ backgroundImage: `url(${goldWall})` }}
      >
        {/* Each key changes with the story, which replays the animations. */}
        <p
          key={`word-${index}`}
          aria-hidden="true"
          className={`absolute top-[21%] left-1/2 -translate-1/2 leading-none font-black whitespace-nowrap text-gold-dark lg:top-[47%] ${hasChanged ? "animate-slide-in" : ""}`}
          style={{ fontSize: `${115 / story.amharicWord.length}cqw` }}
        >
          {story.amharicWord}
        </p>

        <div className="page-width relative grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)_minmax(0,1fr)] lg:items-center lg:gap-7">
          <p
            key={`line-${index}`}
            className={`text-[min(15.5cqw,110px)] leading-[0.88] font-black font-stretch-extra-condensed tracking-[-0.02em] text-balance uppercase lg:text-[min(6.3cqw,92px)] ${hasChanged ? "animate-wipe-in" : ""}`}
          >
            {t(story.line)}
          </p>
          <StoryShirt
            story={story}
            direction={direction}
            onClick={() => showStory(index + 1)}
          />
          <StoryDetails
            stories={stories}
            story={story}
            onPickStory={showStory}
          />
        </div>
      </div>
    </section>
  );
}
