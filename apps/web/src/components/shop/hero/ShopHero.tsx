import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import goldWall from "../../../assets/gold-wall.webp";
import { formatPrice } from "../../../lib/formatPrice";
import { pricesQuery } from "../../../lib/prices";
import { shopShirtsQuery } from "../../../lib/shirts";
import { buttonStyles } from "../../buttonStyles";
import { ShirtPhoto } from "../../ShirtPhoto";

const buttonSize = "min-h-12.5 px-5.5";

export function ShopHero() {
  const { data: shirts } = useQuery(shopShirtsQuery);
  const { data: prices } = useQuery(pricesQuery);
  const firstShirt = shirts?.[0];

  return (
    <section
      className="bg-size-[auto_100%] bg-center bg-no-repeat pt-[31cqw] pb-[40cqw] text-ink md:bg-size-[100%_100%] md:pt-32.5 md:pb-41"
      style={{ backgroundImage: `url(${goldWall})` }}
    >
      <div className="page-width grid gap-3 md:grid-cols-[1.1fr_1fr] md:items-center md:gap-5">
        <div className="space-y-4.5">
          <h1 className="text-[11cqw] leading-[0.95] font-black font-stretch-expanded tracking-[-0.03em] whitespace-nowrap uppercase md:text-[min(6cqw,84px)]">
            One shirt.
            <br />
            Any word.
          </h1>
          <p className="text-[19px] font-semibold text-pretty">
            Heavy oversized tee, black or white.
            {prices && ` ${formatPrice(prices.designPriceEtb)} with your print.`}
          </p>
          <div className="flex flex-wrap gap-3">
            {firstShirt && (
              <Link
                to="/shirts/$slug"
                params={{ slug: firstShirt.slug }}
                className={`${buttonStyles.ink} ${buttonSize}`}
              >
                See the shirt
              </Link>
            )}
            <Link
              to="/create"
              className={`${buttonStyles.inkOutline} ${buttonSize}`}
            >
              Start from blank
            </Link>
          </div>
        </div>

        {/* The turning 3D shirt goes here once the studio is built. */}
        <div className="mx-auto w-[86cqw] max-w-125 md:w-full">
          <ShirtPhoto
            slug="lion-of-judah"
            alt="Black oversized tee with the Lion of Judah print"
          />
        </div>
      </div>
    </section>
  );
}
