import type { Print } from "../readPicture";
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

type PrintToPaint = {
  side: Side;
  area: AreaShape;
  print: Print | undefined;
  // Shows the print area and the resize handle
  showGuides: boolean;
  // How many canvas pixels make one pixel on the screen
  scale: number;
};

// Paints one side's picture on a canvas that is then laid over the shirt.
export function paintPrint(canvas: HTMLCanvasElement, toPaint: PrintToPaint) {
  const { side, area, print, showGuides, scale } = toPaint;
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
  if (print) {
    const { centerX, centerY, width, height, angle } = pictureBox(
      box,
      print.placement,
      print.picture,
    );
    const place = [-width / 2, -height / 2, width, height] as const;
    context.save();
    context.translate(centerX, centerY);
    context.rotate(angle);
    context.imageSmoothingQuality = "high";
    context.drawImage(print.picture.view, ...place);
    if (showGuides) {
      const outline = new Path2D();
      outline.rect(...place);
      drawLine(outline);
    }
    context.restore();
  }
  if (!showGuides) return;

  const areaOutline = new Path2D();
  areaOutline.rect(box.left, box.top, box.width, box.height);
  context.setLineDash([8 * scale, 7 * scale]);
  drawLine(areaOutline);
  context.setLineDash([]);

  if (print) {
    const { x, y } = handlePoint(
      pictureBox(box, print.placement, print.picture),
    );
    context.beginPath();
    context.arc(x, y, 10 * scale, 0, Math.PI * 2);
    context.fillStyle = gold;
    context.fill();
    context.strokeStyle = ink;
    context.lineWidth = 3 * scale;
    context.stroke();
  }
}
