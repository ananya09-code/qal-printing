// Where a picture sits on a shirt. The database uses the same numbers:
// percentages of the area that can be printed.
export type Placement = {
  // The middle of the picture, from the area's top left corner
  centerXPercent: number;
  centerYPercent: number;
  // The height follows from the picture's own shape.
  widthPercent: number;
  rotationDegrees: number;
};

type Area = { widthCm: number; heightCm: number };
type Pixels = { widthPx: number; heightPx: number };

export const minWidthPercent = 5;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

// Moves or shrinks a picture until all of it, corners too, can be printed.
export function fitInArea(
  placement: Placement,
  { widthPx, heightPx }: Pixels,
  { widthCm, heightCm }: Area,
): Placement {
  const angle = (placement.rotationDegrees * Math.PI) / 180;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));

  // The box around the turned picture, for each cm of the picture's width
  const shape = heightPx / widthPx;
  const boxWidth = cos + shape * sin;
  const boxHeight = sin + shape * cos;

  const width = Math.min(
    (placement.widthPercent / 100) * widthCm,
    widthCm / boxWidth,
    heightCm / boxHeight,
  );
  const halfX = ((width * boxWidth) / 2 / widthCm) * 100;
  const halfY = ((width * boxHeight) / 2 / heightCm) * 100;

  return {
    ...placement,
    widthPercent: (width / widthCm) * 100,
    centerXPercent: clamp(placement.centerXPercent, halfX, 100 - halfX),
    centerYPercent: clamp(placement.centerYPercent, halfY, 100 - halfY),
  };
}

// The printed size: 60% of a 35 cm area is 21 cm.
export function printedSize(
  { widthPercent }: Pick<Placement, "widthPercent">,
  { widthPx, heightPx }: Pixels,
  areaWidthCm: number,
) {
  const widthCm = (areaWidthCm * widthPercent) / 100;
  return {
    widthCm,
    heightCm: (widthCm * heightPx) / widthPx,
    pixelsPerInch: widthPx / (widthCm / 2.54),
  };
}

// Below this many pixels in each printed inch, a print starts to look blurry.
export const sharpPixelsPerInch = 150;

// 21 stays "21" and 20.96 becomes "21". 20.94 becomes "20.9".
export const formatCm = (cm: number) => String(Math.round(cm * 10) / 10);
