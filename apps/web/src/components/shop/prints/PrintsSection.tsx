import { useQuery } from "@tanstack/react-query";
import { shopShirtsQuery } from "../../../lib/shirts";
import { PrintCard } from "./PrintCard";
import { UploadCard } from "./UploadCard";

// The first and the seventh card are four times the size.
const largeCards = [0, 6];

export function PrintsSection() {
  const { data: shirts, isPending, isError } = useQuery(shopShirtsQuery);

  return (
    <section className="page-width space-y-7 pt-14 pb-24">
      <h2 className="text-[clamp(34px,5.6cqw,72px)] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
        Pick a print,
        <br />
        make it yours
      </h2>

      {isPending && <p className="text-muted">Loading the shirts…</p>}
      {isError && (
        <p role="alert">We could not load the shirts. Please refresh the page.</p>
      )}

      {/* "Dense" lets small cards fill the gaps beside the large ones. */}
      <div className="grid grid-flow-dense grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4.5">
        {shirts?.map((shirt, index) => (
          <PrintCard
            key={shirt.id}
            shirt={shirt}
            isLarge={largeCards.includes(index)}
          />
        ))}
        <UploadCard />
      </div>
    </section>
  );
}
