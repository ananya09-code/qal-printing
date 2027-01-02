type Placed = {
  centerXPercent: number;
  centerYPercent: number;
  widthPercent: number;
  rotationDegrees: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

// The same place on a shirt of another size. It grows and shrinks with the print
// area, and it gets smaller or moves if it would not fit. The website does the
// same when a customer changes the size: fitInArea in
// apps/web/src/lib/placement.ts
export function fitPrint(
  print: Placed,
  picture: { widthPx: number; heightPx: number },
  area: { widthCm: number; heightCm: number },
) {
  const angle = (print.rotationDegrees * Math.PI) / 180;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));

  // The box around the turned picture, for each cm of the picture's width
  const shape = picture.heightPx / picture.widthPx;
  const boxWidth = cos + shape * sin;
  const boxHeight = sin + shape * cos;

  const width = Math.min(
    (print.widthPercent / 100) * area.widthCm,
    area.widthCm / boxWidth,
    area.heightCm / boxHeight,
  );
  const halfX = ((width * boxWidth) / 2 / area.widthCm) * 100;
  const halfY = ((width * boxHeight) / 2 / area.heightCm) * 100;

  return {
    widthPercent: (width / area.widthCm) * 100,
    centerXPercent: clamp(print.centerXPercent, halfX, 100 - halfX),
    centerYPercent: clamp(print.centerYPercent, halfY, 100 - halfY),
    areaWidthCm: area.widthCm,
    areaHeightCm: area.heightCm,
  };
}
