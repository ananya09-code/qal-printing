import {
  type OrderPrint,
  originalPictureLink,
  printFileLink,
} from "../../../lib/adminOrders";
import {
  formatCm,
  printedSize,
  sharpPixelsPerInch,
} from "../../../lib/placement";
import { buttonStyles } from "../../buttonStyles";

const buttonStyle = `${buttonStyles.outline} min-h-11 px-4 text-[15px]`;

const placeInPile = (layer: number, count: number) =>
  layer === 0 ? " (at the bottom)" : layer === count - 1 ? " (on top)" : "";

type PrintInstructionsProps = {
  print: OrderPrint;
  // How many pictures are on the same side
  countOnSide: number;
};

// How to print one picture. The cm come from the print area as it was when the
// customer ordered, so changing the Print sizes page never changes an order.
export function PrintInstructions(props: PrintInstructionsProps) {
  const { print, countOnSide } = props;
  const { areaWidthCm, areaHeightCm, widthPercent, rotationDegrees } = print;
  const size = printedSize(print, print, areaWidthCm);
  const fromLeft = (areaWidthCm * print.centerXPercent) / 100;
  const fromTop = (areaHeightCm * print.centerYPercent) / 100;
  const turn = Math.round(rotationDegrees);

  return (
    <div className="space-y-2 border-t border-line pt-4">
      <h3 className="font-bold">
        <span className="capitalize">{print.side}</span>
        {countOnSide > 1 &&
          `, picture ${print.layer + 1} of ${countOnSide}${placeInPile(print.layer, countOnSide)}`}
      </h3>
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
      {print.originalId && (
        <p className="text-[15px]">
          The customer removed the background. Print the cut-out.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {print.originalId && (
          <a href={printFileLink(print.id)} className={buttonStyle}>
            Download the cut-out
          </a>
        )}
        <a href={originalPictureLink(print.id)} className={buttonStyle}>
          Download the original
        </a>
      </div>
    </div>
  );
}
