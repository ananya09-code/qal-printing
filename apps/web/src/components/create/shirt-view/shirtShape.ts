import type { Side } from "./shirtTypes";

// The shirt's shape was measured on a grid laid over the shirt photos.
const columns = 100;
const rows = 120;
const count = columns * rows;

// How far the front and the back stand out from the middle
const depths = { front: 0.27, back: 0.22 };

// Each corner holds: position x y z, normal x y z, photo x y, side (0, 1 or 2)
export const valuesPerCorner = 9;

type Point = [column: number, row: number];

// Turns the measured grid into triangles.
export function buildShirtShape(file: ArrayBuffer) {
  const bytes = new Uint8Array(file);
  // First two bytes of thickness for each spot, then one for its outline
  const thickness = new Float32Array(count);
  const outline = new Float32Array(count);
  const isOpen = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    const [low = 0, high = 0] = bytes.subarray(i * 2, i * 2 + 2);
    const edge = bytes[count * 2 + i] ?? 0;
    thickness[i] = (low + high * 256) / 65535;
    // Above zero is inside the shirt.
    outline[i] = edge / 255 - 0.5;
    isOpen[i] = edge & 1;
  }

  const readGrid = (grid: Float32Array, column: number, row: number) => {
    const x = Math.max(0, Math.min(columns - 1, column));
    const y = Math.max(0, Math.min(rows - 1, row));
    return grid[y * columns + x] ?? 0;
  };
  const bulge = (column: number, row: number) =>
    readGrid(thickness, column, row) ** 2;

  // The neck hole is only cut out of the front.
  const neckHole = (column: number, row: number) => {
    const x = (column * 8 - 399.5) / 95;
    const y = Math.max(0, (row * 8 - 100) / 81);
    return (Math.hypot(x, y) - 1) * 1.6;
  };

  const corners: number[] = [];
  const triangles: number[] = [];

  function addSide(side: Side) {
    const isFront = side === "front";
    const depth = isFront ? depths.front : -depths.back;
    const added = new Map<string, number>();

    const inside = (column: number, row: number) => {
      const value = readGrid(outline, column, row);
      return isFront ? Math.min(value, neckHole(column, row)) : value;
    };

    function addCorner(
      key: string,
      column: number,
      row: number,
      z: number,
      [nearColumn, nearRow]: Point,
    ) {
      const known = added.get(key);
      if (known !== undefined) return known;

      const slopeX =
        (bulge(nearColumn + 1, nearRow) - bulge(nearColumn - 1, nearRow)) * 15;
      const slopeY =
        (bulge(nearColumn, nearRow - 1) - bulge(nearColumn, nearRow + 1)) * 15;
      const normal = [
        -depth * depth * slopeX,
        -depth * depth * slopeY,
        2 * depth * z,
      ];
      const length = Math.hypot(...normal) || 1;
      const photoX = (column * 8 + 0.5) / 800;

      const index = corners.length / valuesPerCorner;
      corners.push(
        (column * 8 - 399.5) / 480,
        (480 - row * 8) / 480,
        depth * z,
        ...normal.map((value) => value / length),
        isFront ? photoX : 1 - photoX,
        (row * 8) / 960,
        isFront ? 0 : 1,
      );
      added.set(key, index);
      return index;
    }

    const addGridCorner = ([column, row]: Point) =>
      addCorner(
        `${column},${row}`,
        column,
        row,
        readGrid(thickness, column, row),
        [column, row],
      );

    // Where the outline crosses between a spot inside and one outside
    function addEdgeCorner(from: Point, to: Point) {
      const start = inside(...from);
      const share = start / (start - inside(...to));
      const between = (a: number, b: number) => a + (b - a) * share;
      const isSeam = !isOpen[to[1] * columns + to[0]];
      const z = isSeam
        ? 0
        : between(readGrid(thickness, ...from), readGrid(thickness, ...to));
      return addCorner(
        `${from}-${to}`,
        between(from[0], to[0]),
        between(from[1], to[1]),
        z,
        from,
      );
    }

    for (let row = 0; row < rows - 1; row++) {
      for (let column = 0; column < columns - 1; column++) {
        const square: Point[] = [
          [column, row],
          [column + 1, row],
          [column + 1, row + 1],
          [column, row + 1],
        ];
        const shape: number[] = [];
        square.forEach((point, i) => {
          const next = square[(i + 1) % 4] ?? point;
          const isIn = inside(...point) > 0;
          const isNextIn = inside(...next) > 0;
          if (isIn) shape.push(addGridCorner(point));
          if (isIn && !isNextIn) shape.push(addEdgeCorner(point, next));
          if (!isIn && isNextIn) shape.push(addEdgeCorner(next, point));
        });
        const [first] = shape;
        if (first === undefined) continue;
        for (let i = 1; i < shape.length - 1; i++) {
          triangles.push(first, shape[i] ?? 0, shape[i + 1] ?? 0);
        }
      }
    }
  }

  addSide("front");
  addSide("back");
  const clothTriangles = triangles.length;

  // A dark sheet inside, so no light shows through both sleeves from the side
  const sheet = corners.length / valuesPerCorner;
  for (const [y, z] of [
    [-0.32, -0.13],
    [-0.32, 0.13],
    [0.12, 0.13],
    [0.12, -0.13],
  ] as const) {
    corners.push(0, y, z, 1, 0, 0, 0.5, 0.5, 2);
  }
  triangles.push(sheet, sheet + 1, sheet + 2, sheet, sheet + 2, sheet + 3);

  return {
    corners: new Float32Array(corners),
    triangles: new Uint16Array(triangles),
    // Everything before this is cloth.
    clothTriangles,
  };
}

export type ShirtShape = ReturnType<typeof buildShirtShape>;
