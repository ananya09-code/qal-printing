import { formatCm, printedSize, sharpPixelsPerInch } from "../../lib/placement";
import type { PrintArea } from "../../lib/printAreas";
import type { Print } from "./designHistory";

type PrintSizeProps = {
  print: Print;
  // Missing until the owner has measured this shirt size
  area: PrintArea | undefined;
  shirtSize: string;
  isLoading: boolean;
};

// The real size of the print, which changes while the picture is dragged.
export function PrintSize(props: PrintSizeProps) {
  const { print, area, shirtSize, isLoading } = props;
  if (isLoading) return null;
  if (!shirtSize) {
    return (
      <p className="rounded-md bg-charcoal p-3.5 text-[15px]">
        Pick a shirt size to see how large your print will be.
      </p>
    );
  }
  if (!area) {
    return (
      <p className="rounded-md bg-charcoal p-3.5 text-[15px]">
        We don't have the print size in cm for {shirtSize} yet.
      </p>
    );
  }

  const { picture, placement } = print;
  const { widthCm, heightCm, pixelsPerInch } = printedSize(
    placement,
    picture,
    area.widthCm,
  );

  return (
    <div className="space-y-1 rounded-md bg-charcoal p-3.5">
      <p className="text-xl font-extrabold tabular-nums">
        {formatCm(widthCm)} × {formatCm(heightCm)} cm
      </p>
      <p className="text-sm text-muted">
        The real size of your print on {shirtSize}. The largest is{" "}
        {formatCm(area.widthCm)} × {formatCm(area.heightCm)} cm.
      </p>
      {pixelsPerInch < sharpPixelsPerInch && (
        <p role="status" className="text-[15px] font-semibold text-error">
          This may print blurry. Make it smaller or use a larger picture.
        </p>
      )}
    </div>
  );
}
