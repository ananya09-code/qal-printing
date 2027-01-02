import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import goldWall from "../../../assets/gold-wall.webp";
import { formatPrice } from "../../../lib/formatPrice";
import { pricesQuery } from "../../../lib/prices";
import { shopShirtsQuery } from "../../../lib/shirts";
import { buttonStyles } from "../../buttonStyles";
import { ShirtPhoto } from "../../ShirtPhoto";

const buttonSize = "min-h-12.5 px-4 md:px-5.5";

// Small on phones, so the first shirts to buy are on the first screen.
export function ShopHero() {
  const { data: shirts } = useQuery(shopShirtsQuery);
  const { data: prices } = useQuery(pricesQuery);
  // The first shirts are right below, so this is the last one.
  const shirt = shirts?.at(-1);

  return (
    <section
      className="always-dark bg-size-[100%_100%] bg-center bg-no-repeat pt-[14cqw] pb-[19cqw] text-ink md:pt-32.5 md:pb-41"
      style={{ backgroundImage: `url(${goldWall})` }}
    >
      <div className="page-width grid grid-cols-[1.35fr_1fr] items-center gap-3 md:grid-cols-[1.1fr_1fr] md:gap-5">
        <h1 className="text-[8.2cqw] leading-[0.95] font-black font-stretch-expanded tracking-[-0.03em] whitespace-nowrap uppercase md:self-end md:text-[min(6cqw,84px)]">
          One shirt.
          <br />
          Any word.
        </h1>
        <div className="mx-auto w-full max-w-125 md:row-span-2">
          <ShirtPhoto
            slug={shirt?.slug ?? ""}
            alt={shirt ? `A shirt with the ${shirt.name} print` : ""}
          />
        </div>
        <div className="col-span-2 space-y-3.5 md:col-span-1 md:space-y-4.5 md:self-start">
          <p className="font-semibold text-pretty md:text-[19px]">
            Heavy oversized tee, black or white.
            {prices &&
              ` ${formatPrice(prices.designPriceEtb)} with your print.`}
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#prints" className={`${buttonStyles.ink} ${buttonSize}`}>
              See all prints
            </a>
            <Link
              to="/create"
              className={`${buttonStyles.inkOutline} ${buttonSize}`}
            >
              Start from blank
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
