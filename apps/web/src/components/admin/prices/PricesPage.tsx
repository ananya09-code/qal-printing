import { useSuspenseQuery } from "@tanstack/react-query";
import { adminPricesQuery } from "../../../lib/adminPrices";
import { adminShirtsQuery } from "../../../lib/adminShirts";
import { AdminHeading } from "../AdminHeading";
import { DesignPriceForm } from "./DesignPriceForm";
import { ShopPriceForm } from "./ShopPriceForm";

export function PricesPage() {
  const { data: prices } = useSuspenseQuery(adminPricesQuery);
  const { data: shirts } = useSuspenseQuery(adminShirtsQuery);

  return (
    <>
      <AdminHeading>Prices</AdminHeading>
      <p className="max-w-160 text-muted">
        A new price shows everywhere on the site within a minute. Orders you
        already have keep their old price.
      </p>
      <div className="grid max-w-240 items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <DesignPriceForm saved={prices} />
        {shirts.length > 0 && <ShopPriceForm shirts={shirts} />}
      </div>
    </>
  );
}
