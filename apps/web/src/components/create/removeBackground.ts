// "around" keeps the same color inside the picture, such as white eyes.
// "everywhere" also clears the holes in letters.
export type CutOutChoice = {
  where: "around" | "everywhere";
  // From 1 to 100. Higher also removes colors that are less alike.
  strength: number;
};

export type CutOut = CutOutChoice & {
  // What is left of the picture's smaller copy
  view: HTMLCanvasElement;
  // False when the edges have many colors, as in most photos. Then this way of
  // removing the background doesn't work well.
  isPlain: boolean;
};

type Color = [red: number, green: number, blue: number];

// The color that most of the picture's edge has, and how much of it does.
// Null if the edge is already see-through.
function findBackground(pixels: Uint8ClampedArray, edge: number[]) {
  const groups = new Map<number, { count: number; sum: Color }>();
  let solidCount = 0;
  for (const i of edge) {
    if ((pixels[i * 4 + 3] ?? 0) < 128) continue;
    solidCount++;
    const color = pixels.subarray(i * 4, i * 4 + 3);
    const [red = 0, green = 0, blue = 0] = color;
    // Colors that are nearly the same are counted together.
    const key = ((red >> 5) << 6) | ((green >> 5) << 3) | (blue >> 5);
    const group = groups.get(key) ?? { count: 0, sum: [0, 0, 0] };
    group.count++;
    group.sum[0] += red;
    group.sum[1] += green;
    group.sum[2] += blue;
    groups.set(key, group);
  }

  const [largest] = [...groups.values()].sort((a, b) => b.count - a.count);
  if (!largest || solidCount < edge.length / 2) return null;
  return largest.sum.map((sum) => sum / largest.count) as Color;
}

// The places of the pixels along the picture's four sides
function listEdge(width: number, height: number) {
  const edge: number[] = [];
  for (let x = 0; x < width; x++) edge.push(x, (height - 1) * width + x);
  for (let y = 0; y < height; y++) edge.push(y * width, y * width + width - 1);
  return edge;
}

// Makes one plain background color see-through. It all happens in the browser,
// so the picture isn't sent anywhere.
export function removeBackground(
  picture: HTMLCanvasElement,
  { where, strength }: CutOutChoice,
): CutOut {
  const { width, height } = picture;
  const view = document.createElement("canvas");
  view.width = width;
  view.height = height;
  const context = view.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("This browser can't remove the background.");
  context.drawImage(picture, 0, 0);
  const image = context.getImageData(0, 0, width, height);
  const pixels = image.data;

  const edge = listEdge(width, height);
  const background = findBackground(pixels, edge);
  if (!background) return { where, strength, view, isPlain: true };

  const [red, green, blue] = background;
  const distance = (i: number) =>
    Math.hypot(
      (pixels[i * 4] ?? 0) - red,
      (pixels[i * 4 + 1] ?? 0) - green,
      (pixels[i * 4 + 2] ?? 0) - blue,
    );
  // Closer than `near` is background. From there to `far` it fades out, which
  // keeps the edges smooth.
  const near = strength * 2;
  const far = near * 1.6 + 12;
  const isPlain =
    edge.filter((i) => distance(i) < Math.max(near, 40)).length >
    edge.length * 0.8;

  const clear = (i: number) => {
    const share = Math.max(0, Math.min(1, (distance(i) - near) / (far - near)));
    pixels[i * 4 + 3] = (pixels[i * 4 + 3] ?? 0) * share;
  };

  if (where === "everywhere") {
    for (let i = 0; i < width * height; i++) clear(i);
  } else {
    // Spreads inwards from the edge, for as long as the color is alike.
    const isSeen = new Uint8Array(width * height);
    const toVisit: number[] = [];
    const visit = (i: number) => {
      if (isSeen[i]) return;
      isSeen[i] = 1;
      const isBackground = distance(i) < near || pixels[i * 4 + 3] === 0;
      clear(i);
      if (isBackground) toVisit.push(i);
    };
    edge.forEach(visit);
    for (let i = toVisit.pop(); i !== undefined; i = toVisit.pop()) {
      const x = i % width;
      if (x > 0) visit(i - 1);
      if (x < width - 1) visit(i + 1);
      if (i >= width) visit(i - width);
      if (i < width * (height - 1)) visit(i + width);
    }
  }

  context.putImageData(image, 0, 0);
  return { where, strength, view, isPlain };
}
