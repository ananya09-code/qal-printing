import { type OrderPrint, originalPictureLink } from "../../../lib/adminOrders";
import {
  formatCm,
  printedSize,
  sharpPixelsPerInch,
} from "../../../lib/placement";
import { buttonStyles } from "../../buttonStyles";

// How to print one side. The cm come from the print area as it was when the
// customer ordered, so changing the Sizes page never changes an order.
export function PrintInstructions({ print }: { print: OrderPrint }) {
  const { areaWidthCm, areaHeightCm, widthPercent, rotationDegrees } = print;
  const size = printedSize(print, print, areaWidthCm);
  const fromLeft = (areaWidthCm * print.centerXPercent) / 100;
  const fromTop = (areaHeightCm * print.centerYPercent) / 100;
  const turn = Math.round(rotationDegrees);

  return (
    <div className="space-y-2 border-t border-line pt-4">
      <h3 className="font-bold capitalize">{print.side}</h3>
      <p className="text-xl font-extrabold">
        {formatCm(size.widthCm)} × {formatCm(size.heightCm)} cm
      </p>
      <ul className="text-[15px] text-muted">
        <li>
          Width: {formatCm(widthPercent)}% of {formatCm(areaWidthCm)} cm ={" "}
          {formatCm(size.widthCm)} cm
        </li>
        <li>
          Middle of the picture: {formatCm(fromLeft)} cm from the left and{" "}
          {formatCm(fromTop)} cm from the top of the print area (
          {formatCm(areaWidthCm)} × {formatCm(areaHeightCm)} cm)
        </li>
        {turn !== 0 && (
          <li>
            Turned {Math.abs(turn)}° to the {turn > 0 ? "right" : "left"}
          </li>
        )}
        <li>
          File: {print.widthPx} × {print.heightPx} pixels
        </li>
      </ul>
      {size.pixelsPerInch < sharpPixelsPerInch && (
        <p className="text-[15px] font-semibold text-error">
          This picture is small and may print blurry.
        </p>
      )}
      <a
        href={originalPictureLink(print.id)}
        className={`${buttonStyles.outline} min-h-11 px-4 text-[15px]`}
      >
        Download the original
      </a>
    </div>
  );
}
