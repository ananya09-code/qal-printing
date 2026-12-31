import { useMutation } from "@tanstack/react-query";
import { ImageUp } from "lucide-react";
import { minWidthPercent } from "../../lib/placement";
import { buttonStyles } from "../buttonStyles";
import { PrintSize } from "./PrintSize";
import { RangeField } from "./RangeField";
import { readPicture } from "./readPicture";
import type { Design } from "./useDesign";

// Adds a picture to the side that is showing, and changes its size and turn.
export function PictureTools({ design }: { design: Design }) {
  const { look, size, areas, areAreasLoading, setPicture, place } = design;
  const { side } = look;
  const print = look.prints[side];

  const openPicture = useMutation({
    mutationFn: readPicture,
    onSuccess: setPicture,
  });

  return (
    <section className="space-y-4">
      <div className="space-y-2">
        <label
          className={`${print ? buttonStyles.outline : buttonStyles.gold} min-h-12.5 w-full cursor-pointer gap-2.5 px-4 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold`}
        >
          <ImageUp size={22} aria-hidden="true" />
          {openPicture.isPending
            ? "Opening…"
            : `${print ? "Change" : "Add"} the ${side} picture`}
          <input
            type="file"
            accept="image/png,image/jpeg"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) openPicture.mutate(file);
              // Lets the customer pick the same file again.
              event.target.value = "";
            }}
          />
        </label>
        {openPicture.isError ? (
          <p role="alert" className="text-[15px] font-semibold text-error">
            {openPicture.error.message}
          </p>
        ) : (
          !print && (
            <p className="text-sm text-muted">
              PNG or JPG, up to 25 MB. A PNG with no background looks best.
            </p>
          )
        )}
      </div>

      {print && (
        <>
          <PrintSize
            print={print}
            area={areas[side]}
            shirtSize={size}
            isLoading={areAreasLoading}
          />
          <RangeField
            label="Size"
            min={minWidthPercent}
            max={100}
            value={print.placement.widthPercent}
            unit="%"
            onChange={(widthPercent) => place(side, { widthPercent })}
          />
          <RangeField
            label="Turn"
            min={-180}
            max={180}
            value={print.placement.rotationDegrees}
            unit="°"
            onChange={(rotationDegrees) => place(side, { rotationDegrees })}
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                place(side, { centerXPercent: 50, rotationDegrees: 0 })
              }
              className={`${buttonStyles.outline} min-h-11 flex-1 px-3 text-[15px]`}
            >
              Center it
            </button>
            <button
              type="button"
              onClick={() => setPicture(undefined)}
              className={`${buttonStyles.danger} min-h-11 flex-1 px-3 text-[15px]`}
            >
              Remove it
            </button>
          </div>
        </>
      )}
    </section>
  );
}
