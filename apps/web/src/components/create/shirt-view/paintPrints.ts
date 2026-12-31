import type { Print } from "../designHistory";
import {
  type AreaShape,
  handlePoint,
  pictureBox,
  printBox,
  printCanvas,
} from "./printBox";
import type { Side } from "./shirtTypes";

const gold = "#e8cb88";
const ink = "#0b0c0e";

type PrintsToPaint = {
  side: Side;
  area: AreaShape;
  // The last one is on top.
  prints: Print[];
  selectedId: string | undefined;
  // Shows the print area and the resize handle
  showGuides: boolean;
  // How many canvas pixels make one pixel on the screen
  scale: number;
};

// Paints one side's pictures on a canvas that is then laid over the shirt.
export function paintPrints(canvas: HTMLCanvasElement, toPaint: PrintsToPaint) {
  const { side, area, prints, selectedId, showGuides, scale } = toPaint;
  const selected = prints.find((print) => print.id === selectedId);
  canvas.width = printCanvas.width;
  canvas.height = printCanvas.height;
  const context = canvas.getContext("2d");
  if (!context) return;

  // A dark line under a gold one can be seen on both shirts.
  const drawLine = (path: Path2D) => {
    context.strokeStyle = ink;
    context.lineWidth = 4 * scale;
    context.stroke(path);
    context.strokeStyle = gold;
    context.lineWidth = 2 * scale;
    context.stroke(path);
  };

  const box = printBox(side, area);
  context.imageSmoothingQuality = "high";
  for (const { picture, cutOut, placement } of prints) {
    const place = pictureBox(box, placement, picture);
    const { width, height } = place;
    context.save();
    context.translate(place.centerX, place.centerY);
    context.rotate(place.angle);
    context.drawImage(
      cutOut?.view ?? picture.view,
      -width / 2,
      -height / 2,
      width,
      height,
    );
    context.restore();
  }
  if (!showGuides) return;

  const areaOutline = new Path2D();
  areaOutline.rect(box.left, box.top, box.width, box.height);
  context.setLineDash([8 * scale, 7 * scale]);
  drawLine(areaOutline);
  context.setLineDash([]);

  if (selected) {
    const place = pictureBox(box, selected.placement, selected.picture);
    const { centerX, centerY, width, height, angle } = place;
    const outline = new Path2D();
    outline.rect(-width / 2, -height / 2, width, height);
    context.save();
    context.translate(centerX, centerY);
    context.rotate(angle);
    drawLine(outline);
    context.restore();

    const { x, y } = handlePoint(place);
    context.beginPath();
    context.arc(x, y, 10 * scale, 0, Math.PI * 2);
    context.fillStyle = gold;
    context.fill();
    context.strokeStyle = ink;
    context.lineWidth = 3 * scale;
    context.stroke();
  }
}
