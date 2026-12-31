import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import {
  adminPrintAreasQuery,
  type PrintArea,
  savePrintAreas,
} from "../../../lib/adminPrintAreas";
import { allSizes } from "../../../lib/adminShirts";
import { buttonStyles } from "../../buttonStyles";
import { AreaFields } from "./AreaFields";
import { fromInputs, toInputs } from "./areaInputs";

export function SizesForm({ savedAreas }: { savedAreas: PrintArea[] }) {
  const [inputs, setInputs] = useState(() => toInputs(savedAreas));
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: () => savePrintAreas(fromInputs(inputs)),
    onSuccess: () => queryClient.invalidateQueries(adminPrintAreasQuery),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    saveMutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-190 space-y-6.5">
      <div className="divide-y divide-line border-y border-line">
        {allSizes.map((shirtSize) => (
          <section
            key={shirtSize}
            className="grid gap-4 py-5 sm:grid-cols-[64px_1fr_1fr] sm:gap-8"
          >
            <h2 className="text-2xl font-black font-stretch-expanded">
              {shirtSize}
            </h2>
            {inputs.map(
              (area, index) =>
                area.shirtSize === shirtSize && (
                  <AreaFields
                    key={area.side}
                    area={area}
                    onChange={(changed) => {
                      setInputs(inputs.with(index, changed));
                      saveMutation.reset();
                    }}
                  />
                ),
            )}
          </section>
        ))}
      </div>

      {saveMutation.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {saveMutation.error.message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={saveMutation.isPending}
          className={`${buttonStyles.gold} min-h-12.5 px-6`}
        >
          {saveMutation.isPending ? "Saving…" : "Save sizes"}
        </button>
        <p role="status" className="font-semibold">
          {saveMutation.isSuccess && "Sizes saved."}
        </p>
      </div>
    </form>
  );
}
