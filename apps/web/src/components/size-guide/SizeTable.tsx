import { allSizes } from "../../lib/adminShirts";
import { useT } from "../../lib/language";
import type { Shop } from "../../lib/shop";

// Only the sizes that the owner has measured
export function SizeTable({ chart }: { chart: Shop["sizeChart"] }) {
  const t = useT();

  return (
    <table className="w-full text-left tabular-nums">
      <thead>
        <tr className="border-b border-field">
          <th scope="col" className="py-2.5">
            {t("Size")}
          </th>
          <th scope="col" className="py-2.5">
            {t("Chest")}
          </th>
          <th scope="col" className="py-2.5">
            {t("Length")}
          </th>
        </tr>
      </thead>
      <tbody>
        {allSizes.map((size) => {
          const measures = chart[size];
          return (
            measures && (
              <tr key={size} className="border-b border-line">
                <th scope="row" className="py-3 text-xl font-black">
                  {size}
                </th>
                <td>{t("{count} cm", { count: measures.chestCm })}</td>
                <td>{t("{count} cm", { count: measures.lengthCm })}</td>
              </tr>
            )
          );
        })}
      </tbody>
    </table>
  );
}

export const hasSizeChart = (shop: Shop | undefined) =>
  shop !== undefined && Object.keys(shop.sizeChart).length > 0;
