import { fragmentShader, vertexShader } from "./shirtShaders";
import { type ShirtShape, valuesPerCorner } from "./shirtShape";
import type {
  Color,
  ShirtDrawing,
  ShirtPhotos,
  ShirtPoint,
  ShirtPose,
  Side,
} from "./shirtTypes";

// How far away the eye is. The shirt is 2 high.
const eyeDistance = 5.2;

// Turns first around the shirt's height, then tips it. Column by column.
function turnMatrix(yaw: number, pitch: number) {
  const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
  const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
  return [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy] as const;
}

// Draws the shirt with WebGL. Answers null where that is not available.
export function createShirt3d(
  canvas: HTMLCanvasElement,
  shape: ShirtShape,
  photos: ShirtPhotos,
): ShirtDrawing | null {
  const gl = canvas.getContext("webgl2");
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const { corners, triangles, clothTriangles } = shape;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
  ["position", "normal", "photo"].forEach((name, i) => {
    const place = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(
      place,
      3,
      gl.FLOAT,
      false,
      valuesPerCorner * 4,
      i * 12,
    );
  });

  gl.enable(gl.DEPTH_TEST);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    turn: uniform("turn"),
    scale: uniform("scale"),
    isBlack: uniform("isBlack"),
  };
  ["frontPhoto", "backPhoto", "frontPrint", "backPrint"].forEach((name, i) =>
    gl.uniform1i(uniform(name), i),
  );

  const smoother = gl.getExtension("EXT_texture_filter_anisotropic");
  function fillTexture(texture: WebGLTexture, picture: TexImageSource) {
    if (!gl) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      picture,
    );
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  function createTexture(picture: TexImageSource) {
    if (!gl) throw new Error("WebGL is gone");
    const texture = gl.createTexture();
    fillTexture(texture, picture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    if (smoother) {
      gl.texParameterf(gl.TEXTURE_2D, smoother.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
    return texture;
  }

  const empty = document.createElement("canvas");
  const printTextures: Record<Side, WebGLTexture> = {
    front: createTexture(empty),
    back: createTexture(empty),
  };
  const createPhotoTextures = (color: Color) => ({
    front: createTexture(photos[color].front),
    back: createTexture(photos[color].back),
  });
  const photoTextures = {
    black: createPhotoTextures("black"),
    white: createPhotoTextures("white"),
  };

  let lastPose: ShirtPose | null = null;

  function draw(pose: ShirtPose) {
    if (!gl) return;
    lastPose = pose;
    const { color, yaw, pitch, width, height, shirtHeight, pixelRatio } = pose;
    const pixelWidth = Math.round(width * pixelRatio);
    const pixelHeight = Math.round(height * pixelRatio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    gl.viewport(0, 0, pixelWidth, pixelHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(uniforms.turn, false, turnMatrix(yaw, pitch));
    gl.uniform3f(
      uniforms.scale,
      shirtHeight / width,
      shirtHeight / height,
      eyeDistance,
    );
    gl.uniform1f(uniforms.isBlack, color === "black" ? 1 : 0);
    [
      photoTextures[color].front,
      photoTextures[color].back,
      printTextures.front,
      printTextures.back,
    ].forEach((texture, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
  }

  // Finds the nearest triangle under the point, then the spot inside it.
  function findPoint(x: number, y: number): ShirtPoint | null {
    if (!lastPose) return null;
    const { yaw, pitch, width, height, shirtHeight } = lastPose;
    const m = turnMatrix(yaw, pitch);
    const pointX = (x - width / 2) / (shirtHeight / 2);
    const pointY = -(y - height / 2) / (shirtHeight / 2);

    // Every corner as it is on the screen, with its distance
    const onScreen = new Float32Array((corners.length / valuesPerCorner) * 3);
    for (let i = 0, j = 0; i < corners.length; i += valuesPerCorner, j += 3) {
      const [cx = 0, cy = 0, cz = 0] = corners.subarray(i, i + 3);
      const near = m[2] * cx + m[5] * cy + m[8] * cz;
      const w = 1 - near / eyeDistance;
      onScreen[j] = (m[0] * cx + m[3] * cy + m[6] * cz) / w;
      onScreen[j + 1] = (m[1] * cx + m[4] * cy + m[7] * cz) / w;
      onScreen[j + 2] = near;
    }

    let nearest = Number.NEGATIVE_INFINITY;
    let found: ShirtPoint | null = null;
    for (let i = 0; i < clothTriangles; i += 3) {
      const [a = 0, b = 0, c = 0] = triangles.subarray(i, i + 3);
      const [ax = 0, ay = 0, az = 0] = onScreen.subarray(a * 3, a * 3 + 3);
      const [bx = 0, by = 0, bz = 0] = onScreen.subarray(b * 3, b * 3 + 3);
      const [cx = 0, cy = 0, cz = 0] = onScreen.subarray(c * 3, c * 3 + 3);

      const area = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (!area) continue;
      const shareA =
        ((by - cy) * (pointX - cx) + (cx - bx) * (pointY - cy)) / area;
      const shareB =
        ((cy - ay) * (pointX - cx) + (ax - cx) * (pointY - cy)) / area;
      const shareC = 1 - shareA - shareB;
      if (shareA < 0 || shareB < 0 || shareC < 0) continue;

      const near = shareA * az + shareB * bz + shareC * cz;
      if (near <= nearest) continue;
      nearest = near;
      const mix = (value: number) =>
        shareA * (corners[a * valuesPerCorner + value] ?? 0) +
        shareB * (corners[b * valuesPerCorner + value] ?? 0) +
        shareC * (corners[c * valuesPerCorner + value] ?? 0);
      found = { side: mix(8) > 0.5 ? "back" : "front", x: mix(6), y: mix(7) };
    }
    return found;
  }

  return {
    setPrint: (side, print) => fillTexture(printTextures[side], print),
    draw,
    findPoint,
  };
}
