import type { Placement } from "../../../lib/placement";
import type { Picture } from "../readPicture";
import type { Side } from "./shirtTypes";

export type AreaShape = { widthCm: number; heightCm: number };

// Prints are drawn on a canvas that covers the whole shirt photo.
export const printCanvas = { width: 1200, height: 1440 };

// The part of the shirt photo where a print looks right, from 0 to 1.
// The back starts higher, because it has no neck hole.
const roomOnShirt = {
  front: { top: 0.24, width: 0.48, height: 0.64 },
  back: { top: 0.17, width: 0.48, height: 0.71 },
};

// The print area on the canvas. It has the same shape as the owner's real
// area, so a picture that fills half of one fills half of the other.
export function printBox(side: Side, { widthCm, heightCm }: AreaShape) {
  const room = roomOnShirt[side];
  const perCm = Math.min(
    (room.width * printCanvas.width) / widthCm,
    (room.height * printCanvas.height) / heightCm,
  );
  const width = widthCm * perCm;
  return {
    left: (printCanvas.width - width) / 2,
    top: room.top * printCanvas.height,
    width,
    height: heightCm * perCm,
  };
}

export type PrintBox = ReturnType<typeof printBox>;

// Where the picture is on the canvas
export function pictureBox(
  box: PrintBox,
  placement: Placement,
  { widthPx, heightPx }: Picture,
) {
  const width = (box.width * placement.widthPercent) / 100;
  return {
    centerX: box.left + (box.width * placement.centerXPercent) / 100,
    centerY: box.top + (box.height * placement.centerYPercent) / 100,
    width,
    height: (width * heightPx) / widthPx,
    angle: (placement.rotationDegrees * Math.PI) / 180,
  };
}

export type PictureBox = ReturnType<typeof pictureBox>;

// The bottom right corner, which has the handle to resize the picture
export function handlePoint(picture: PictureBox) {
  const { centerX, centerY, width, height, angle } = picture;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return {
    x: centerX + (width * cos - height * sin) / 2,
    y: centerY + (width * sin + height * cos) / 2,
  };
}

// Small pictures are still easy to grab: the finger may miss by `extra`.
export function isOnPicture(
  { centerX, centerY, width, height, angle }: PictureBox,
  x: number,
  y: number,
  extra: number,
) {
  const [cos, sin] = [Math.cos(-angle), Math.sin(-angle)];
  const [fromX, fromY] = [x - centerX, y - centerY];
  return (
    Math.abs(fromX * cos - fromY * sin) < width / 2 + extra &&
    Math.abs(fromX * sin + fromY * cos) < height / 2 + extra
  );
}
