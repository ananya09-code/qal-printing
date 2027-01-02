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
import { useT } from "../../../lib/language";

const buttonStyle = `${buttonStyles.outline} min-h-11 px-4 text-[15px]`;

const placeInPile = (layer: number, count: number) =>
  layer === 0 ? "(at the bottom)" : layer === count - 1 ? "(on top)" : "";

type PrintInstructionsProps = {
  print: OrderPrint;
  // How many pictures are on the same side
  countOnSide: number;
};

// How to print one picture. The cm come from the print area as it was when the
// customer ordered, so changing the Print sizes page never changes an order.
export function PrintInstructions(props: PrintInstructionsProps) {
  const t = useT();
  const { print, countOnSide } = props;
  const { areaWidthCm, areaHeightCm, widthPercent, rotationDegrees } = print;
  const size = printedSize(print, print, areaWidthCm);
  const fromLeft = (areaWidthCm * print.centerXPercent) / 100;
  const fromTop = (areaHeightCm * print.centerYPercent) / 100;
  const turn = Math.round(rotationDegrees);

  return (
    <div className="space-y-2 border-t border-line pt-4">
      <h3 className="font-bold">
        <span className="capitalize">{t(print.side)}</span>
        {countOnSide > 1 &&
          `${t(",")} ${t("picture {number} of {count}", { number: print.layer + 1, count: countOnSide })} ${t(placeInPile(print.layer, countOnSide))}`}
      </h3>
      <p className="text-xl font-extrabold">
        {t("{width} × {height} cm", {
          width: formatCm(size.widthCm),
          height: formatCm(size.heightCm),
        })}
      </p>
      <ul className="text-[15px] text-muted">
        <li>
          {t("Width: {percent}% of {area} cm = {width} cm", {
            percent: formatCm(widthPercent),
            area: formatCm(areaWidthCm),
            width: formatCm(size.widthCm),
          })}
        </li>
        <li>
          {t(
            "Middle of the picture: {left} cm from the left and {top} cm from the top of the print area ({width} × {height} cm)",
            {
              left: formatCm(fromLeft),
              top: formatCm(fromTop),
              width: formatCm(areaWidthCm),
              height: formatCm(areaHeightCm),
            },
          )}
        </li>
        {turn !== 0 && (
          <li>
            {t(
              turn > 0
                ? "Turned {degrees}° to the right"
                : "Turned {degrees}° to the left",
              { degrees: Math.abs(turn) },
            )}
          </li>
        )}
        <li>
          {t("File: {width} × {height} pixels", {
            width: print.widthPx,
            height: print.heightPx,
          })}
        </li>
      </ul>
      {size.pixelsPerInch < sharpPixelsPerInch && (
        <p className="text-[15px] font-semibold text-error">
          {t("This picture is small and may print blurry.")}
        </p>
      )}
      {print.originalId && (
        <p className="text-[15px]">
          {t("The customer removed the background. Print the cut-out.")}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {print.originalId && (
          <a href={printFileLink(print.id)} className={buttonStyle}>
            {t("Download the cut-out")}
          </a>
        )}
        <a href={originalPictureLink(print.id)} className={buttonStyle}>
          {t("Download the original")}
        </a>
      </div>
    </div>
  );
}
