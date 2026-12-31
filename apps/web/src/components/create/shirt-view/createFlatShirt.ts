import type { ShirtDrawing, ShirtPhotos, ShirtPose, Side } from "./shirtTypes";

// The shirt photos are 5 wide and 6 high.
const shirtShape = 5 / 6;

const sideFacing = ({ yaw }: ShirtPose): Side =>
  Math.cos(yaw) >= 0 ? "front" : "back";

// Shows the shirt photo with the print on it, for browsers without 3D.
export function createFlatShirt(
  canvas: HTMLCanvasElement,
  photos: ShirtPhotos,
): ShirtDrawing {
  const prints: Partial<Record<Side, HTMLCanvasElement>> = {};
  let lastPose: ShirtPose | null = null;

  return {
    setPrint(side, print) {
      prints[side] = print;
    },
    draw(pose) {
      lastPose = pose;
      const { color, width, height, shirtHeight, pixelRatio } = pose;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      const context = canvas.getContext("2d");
      if (!context) return;

      const side = sideFacing(pose);
      const print = prints[side];
      const shirtWidth = shirtHeight * shirtShape;
      const place = [
        (width - shirtWidth) / 2,
        (height - shirtHeight) / 2,
        shirtWidth,
        shirtHeight,
      ] as const;
      context.scale(pixelRatio, pixelRatio);
      context.drawImage(photos[color][side], ...place);
      if (print) context.drawImage(print, ...place);
    },
    findPoint(x, y) {
      if (!lastPose) return null;
      const { width, height, shirtHeight } = lastPose;
      const point = {
        side: sideFacing(lastPose),
        x: 0.5 + (x - width / 2) / (shirtHeight * shirtShape),
        y: 0.5 + (y - height / 2) / shirtHeight,
      };
      const isOnShirt =
        point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1;
      return isOnShirt ? point : null;
    },
  };
}
