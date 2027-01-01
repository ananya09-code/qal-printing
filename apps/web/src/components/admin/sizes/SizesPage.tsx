import { useSuspenseQuery } from "@tanstack/react-query";
import { adminPrintAreasQuery } from "../../../lib/adminPrintAreas";
import { AdminHeading } from "../AdminHeading";
import { SizesForm } from "./SizesForm";

export function SizesPage() {
  const { data: savedAreas } = useSuspenseQuery(adminPrintAreasQuery);

  return (
    <>
      <AdminHeading>Print sizes</AdminHeading>
      <div className="max-w-160 space-y-2 text-muted">
        <p>
          Enter the largest print you can make on each shirt size, in
          centimeters.
        </p>
        <p>
          Lay the shirt flat. Measure only the area you can print on, not the
          whole shirt. Width is from left to right. Height is from top to
          bottom.
        </p>
        <p>
          If a size is empty, customers can't order their own design in it.
          Shirts from the shop still work.
        </p>
      </div>
      <SizesForm savedAreas={savedAreas} />
    </>
  );
}
