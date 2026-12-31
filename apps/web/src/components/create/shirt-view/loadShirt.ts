import blackBack from "../../../assets/shirts/3d/black-back.webp";
import blackFront from "../../../assets/shirts/3d/black-front.webp";
import shapeUrl from "../../../assets/shirts/3d/shirt-shape.bin?url";
import whiteBack from "../../../assets/shirts/3d/white-back.webp";
import whiteFront from "../../../assets/shirts/3d/white-front.webp";
import { createFlatShirt } from "./createFlatShirt";
import { createShirt3d } from "./createShirt3d";
import { buildShirtShape } from "./shirtShape";
import type { ShirtDrawing, ShirtPhotos } from "./shirtTypes";

async function loadPhoto(link: string) {
  const photo = new Image();
  photo.src = link;
  await photo.decode();
  return photo;
}

async function loadPhotos(): Promise<ShirtPhotos> {
  const [front, back, whiteFrontPhoto, whiteBackPhoto] = await Promise.all([
    loadPhoto(blackFront),
    loadPhoto(blackBack),
    loadPhoto(whiteFront),
    loadPhoto(whiteBack),
  ]);
  return {
    black: { front, back },
    white: { front: whiteFrontPhoto, back: whiteBackPhoto },
  };
}

async function loadShape() {
  const res = await fetch(shapeUrl);
  if (!res.ok) throw new Error("Could not load the shirt");
  return buildShirtShape(await res.arrayBuffer());
}

// Answers null if this browser can't draw in 3D.
export async function loadShirt(
  canvas: HTMLCanvasElement,
  is3d: boolean,
  signal: AbortSignal,
): Promise<ShirtDrawing | null> {
  const [photos, shape] = await Promise.all([
    loadPhotos(),
    is3d ? loadShape() : null,
  ]);
  // The page may have closed meanwhile. A canvas can only have one shirt.
  signal.throwIfAborted();
  return shape
    ? createShirt3d(canvas, shape, photos)
    : createFlatShirt(canvas, photos);
}
