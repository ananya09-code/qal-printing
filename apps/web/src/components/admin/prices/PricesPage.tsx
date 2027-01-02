import { useSuspenseQuery } from "@tanstack/react-query";
import { adminPricesQuery } from "../../../lib/adminPrices";
import { adminShirtsQuery } from "../../../lib/adminShirts";
import { adminShopQuery } from "../../../lib/adminShop";
import { AdminHeading } from "../AdminHeading";
import { DeliveryPriceForm } from "./DeliveryPriceForm";
import { DesignPriceForm } from "./DesignPriceForm";
import { ShopPriceForm } from "./ShopPriceForm";
import { useT } from "../../../lib/language";

export function PricesPage() {
  const t = useT();
  const { data: prices } = useSuspenseQuery(adminPricesQuery);
  const { data: shirts } = useSuspenseQuery(adminShirtsQuery);
  const { data: shop } = useSuspenseQuery(adminShopQuery);

  return (
    <>
      <AdminHeading>{t("Prices")}</AdminHeading>
      <p className="max-w-160 text-muted">
        {t(
          "A new price shows everywhere on the site within a minute. Orders you already have keep their old price.",
        )}
      </p>
      <div className="grid max-w-240 items-start gap-6 lg:grid-cols-2">
        <DesignPriceForm saved={prices} />
        {shirts.length > 0 && <ShopPriceForm shirts={shirts} />}
        <div className="lg:col-span-2">
          <DeliveryPriceForm shop={shop} />
        </div>
      </div>
    </>
  );
}
