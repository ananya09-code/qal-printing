export type Side = "front" | "back";
export type Color = "black" | "white";

// A spot on the shirt pictures, from 0 to 1, with the side it is on
export type ShirtPoint = { side: Side; x: number; y: number };

export type ShirtPose = {
  color: Color;
  // How far the shirt is turned and tipped, in radians
  yaw: number;
  pitch: number;
  // The canvas and the shirt in it, in CSS pixels
  width: number;
  height: number;
  shirtHeight: number;
  pixelRatio: number;
};

// Draws a shirt on a canvas. There is a 3D one, and a flat one for browsers
// without 3D.
export type ShirtDrawing = {
  setPrint: (side: Side, print: HTMLCanvasElement) => void;
  draw: (pose: ShirtPose) => void;
  // Finds the spot of the shirt under a point of the canvas.
  findPoint: (x: number, y: number) => ShirtPoint | null;
};

export type ShirtPhotos = Record<Color, Record<Side, HTMLImageElement>>;
