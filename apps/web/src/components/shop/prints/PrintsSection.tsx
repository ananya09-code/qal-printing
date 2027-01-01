import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { shopShirtsQuery } from "../../../lib/shirts";
import { buttonStyles } from "../../buttonStyles";
import { findFilters } from "./findFilters";
import { PrintCard } from "./PrintCard";
import { UploadCard } from "./UploadCard";

// The first and the seventh card are four times the size.
const largeCards = [0, 6];

export function PrintsSection() {
  const { data: shirts, isError, isFetching, refetch } =
    useQuery(shopShirtsQuery);
  const [filterName, setFilterName] = useState("All");
  const filters = findFilters(shirts ?? []);
  const filter = filters.find(({ name }) => name === filterName);
  const shown = filter ? shirts?.filter(filter.isIn) : shirts;

  return (
    <section
      id="prints"
      className="page-width scroll-mt-4 space-y-5 pt-7 pb-24 md:space-y-7 md:pt-14"
    >
      <h2 className="text-[clamp(34px,5.6cqw,72px)] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
        Pick a print
      </h2>

      {filters.length > 1 && (
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
          {filters.map(({ name }) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === (filter?.name ?? "All")}
              onClick={() => setFilterName(name)}
              className="min-h-11 rounded-md border-[1.5px] border-field px-4 font-bold aria-pressed:border-paper aria-pressed:bg-paper aria-pressed:text-ink"
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {!shirts && isError && !isFetching && (
        <div role="alert" className="space-y-3">
          <p className="text-lg font-semibold">
            We could not load the shirts. Check your internet.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className={`${buttonStyles.gold} min-h-12.5 px-5.5`}
          >
            Try again
          </button>
        </div>
      )}

      {/* "Dense" lets small cards fill the gaps beside the large ones. */}
      <div className="grid grid-flow-dense grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4.5">
        {!shirts && (!isError || isFetching) && <LoadingCards />}
        {shown?.map((shirt, index) => (
          <PrintCard
            key={shirt.id}
            shirt={shirt}
            isLarge={largeCards.includes(index)}
          />
        ))}
        {shirts && <UploadCard />}
      </div>
    </section>
  );
}

// Gray cards in the places where the shirts will be
function LoadingCards() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading the shirts…
      </p>
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className={`aspect-[1/1.06] animate-pulse rounded-md bg-charcoal ${index === 0 ? "col-span-2 row-span-2" : ""}`}
        />
      ))}
    </>
  );
}
