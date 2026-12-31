import type { Placement } from "../../../lib/placement";
import { prefersReducedMotion } from "../../../lib/prefersReducedMotion";
import type { Print } from "../designHistory";
import { paintPrints } from "./paintPrints";
import {
  type AreaShape,
  handlePoint,
  isOnPicture,
  pictureBox,
  printBox,
  printCanvas,
} from "./printBox";
import type { Color, ShirtDrawing, ShirtPoint, Side } from "./shirtTypes";

export type ShirtLook = {
  color: Color;
  side: Side;
  prints: Record<Side, Print[]>;
  areas: Record<Side, AreaShape>;
  // The picture with the handle
  selectedId: string | undefined;
};

type StageEvents = {
  onSideChange: (side: Side) => void;
  onSelect: (id: string) => void;
  onPlace: (side: Side, id: string, change: Partial<Placement>) => void;
};

const sides: Side[] = ["front", "back"];
const restingPitch = 0.05;
const fullTurn = Math.PI * 2;
const previewSize = { width: 600, height: 720 };
const previewBackground = "#a9a69f";

// Runs the shirt on its canvas: turns it, and lets people drag the picture.
export class ShirtStage {
  private canvas: HTMLCanvasElement;
  private shirt: ShirtDrawing;
  private look: ShirtLook;
  private events: StageEvents;
  private printCanvases = {
    front: document.createElement("canvas"),
    back: document.createElement("canvas"),
  };

  private yaw: number;
  private pitch = restingPitch;
  // The turn it is moving to, or null when it is free
  private goal: number | null = null;
  private speed = 0;
  private frameId = 0;
  private lastTime = 0;
  // Stops the current drag, if there is one
  private endDrag: (() => void) | null = null;
  private sizeWatcher: ResizeObserver;

  constructor(
    canvas: HTMLCanvasElement,
    shirt: ShirtDrawing,
    look: ShirtLook,
    events: StageEvents,
  ) {
    this.canvas = canvas;
    this.shirt = shirt;
    this.look = look;
    this.events = events;
    this.yaw = look.side === "front" ? 0 : Math.PI;

    canvas.addEventListener("pointerdown", this.handlePointerDown);
    // Not passive, so that dragging the picture doesn't scroll the page.
    canvas.addEventListener("touchstart", this.handleTouchStart, {
      passive: false,
    });
    this.sizeWatcher = new ResizeObserver(() => {
      this.paintPrints();
      this.draw();
    });
    this.sizeWatcher.observe(canvas);
  }

  stop() {
    this.endDrag?.();
    cancelAnimationFrame(this.frameId);
    this.sizeWatcher.disconnect();
    this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    this.canvas.removeEventListener("touchstart", this.handleTouchStart);
  }

  show(look: ShirtLook) {
    const before = this.look;
    this.look = look;
    const changed = sides.filter(
      (side) =>
        look.prints[side] !== before.prints[side] ||
        look.areas[side] !== before.areas[side],
    );
    if (look.selectedId !== before.selectedId) this.paintPrints();
    else this.paintPrints(true, changed);
    // Shows the change if the shirt was turned away.
    if (changed.length > 0 && !this.endDrag) this.turnTo(look.side);
    if (look.side !== before.side) this.turnTo(look.side);
    this.requestFrame();
  }

  // A picture of the front and the back, without the guides
  async takePreview() {
    const { width, height } = previewSize;
    const preview = document.createElement("canvas");
    preview.width = width * 2;
    preview.height = height;
    const context = preview.getContext("2d");
    if (!context) throw new Error("This browser can't draw the preview.");
    context.fillStyle = previewBackground;
    context.fillRect(0, 0, preview.width, height);

    this.paintPrints(false);
    sides.forEach((side, i) => {
      this.shirt.draw({
        color: this.look.color,
        yaw: side === "front" ? 0 : Math.PI,
        pitch: 0,
        width,
        height,
        shirtHeight: height * 0.96,
        pixelRatio: 1,
      });
      context.drawImage(this.canvas, i * width, 0, width, height);
    });
    this.paintPrints();
    this.draw();

    const blob = await new Promise<Blob | null>((resolve) =>
      preview.toBlob(resolve, "image/jpeg", 0.88),
    );
    if (!blob) throw new Error("This browser can't make the preview.");
    return { blob, widthPx: preview.width, heightPx: preview.height };
  }

  private get shirtHeight() {
    const { clientWidth, clientHeight } = this.canvas;
    return Math.min(clientWidth * 1.16, clientHeight * 0.96);
  }

  // Print canvas pixels for each pixel on the screen
  private get printScale() {
    return printCanvas.height / Math.max(1, this.shirtHeight);
  }

  private paintPrints(showGuides = true, sidesToPaint = sides) {
    for (const side of sidesToPaint) {
      const canvas = this.printCanvases[side];
      paintPrints(canvas, {
        side,
        area: this.look.areas[side],
        prints: this.look.prints[side],
        selectedId: this.look.selectedId,
        showGuides,
        scale: this.printScale,
      });
      this.shirt.setPrint(side, canvas);
    }
  }

  private draw() {
    const { clientWidth, clientHeight } = this.canvas;
    if (!clientWidth || !clientHeight) return;
    this.shirt.draw({
      color: this.look.color,
      yaw: this.yaw,
      pitch: this.pitch,
      width: clientWidth,
      height: clientHeight,
      shirtHeight: this.shirtHeight,
      pixelRatio: Math.min(2, window.devicePixelRatio || 1),
    });
  }

  private turnTo(side: Side) {
    const target = side === "front" ? 0 : Math.PI;
    // The short way round
    const away = target - this.yaw;
    this.goal = this.yaw + away - fullTurn * Math.round(away / fullTurn);
    this.speed = 0;
    this.requestFrame();
  }

  private requestFrame() {
    if (this.frameId) return;
    this.lastTime = performance.now();
    this.frameId = requestAnimationFrame(this.handleFrame);
  }

  private handleFrame = (time: number) => {
    const seconds = Math.min(0.05, Math.max(0, time - this.lastTime) / 1000);
    this.lastTime = time;
    this.frameId = 0;

    if (this.goal !== null) {
      const share = prefersReducedMotion() ? 1 : 1 - Math.exp(-seconds * 7);
      this.yaw += (this.goal - this.yaw) * share;
      this.pitch += (restingPitch - this.pitch) * share;
      if (Math.abs(this.goal - this.yaw) < 0.002) {
        this.yaw = this.goal;
        this.goal = null;
      }
    } else if (Math.abs(this.speed) > 0.02) {
      this.yaw += this.speed * seconds;
      this.speed *= Math.exp(-seconds * 3.2);
      this.noticeSide();
    }
    this.draw();

    if (this.goal !== null || Math.abs(this.speed) > 0.02) {
      this.frameId = requestAnimationFrame(this.handleFrame);
    }
  };

  // Tells the page when the shirt was turned to its other side.
  private noticeSide() {
    const side = Math.cos(this.yaw) >= 0 ? "front" : "back";
    if (side === this.look.side) return;
    this.look = { ...this.look, side };
    this.events.onSideChange(side);
  }

  private findPoint(event: { clientX: number; clientY: number }) {
    const { left, top } = this.canvas.getBoundingClientRect();
    return this.shirt.findPoint(event.clientX - left, event.clientY - top);
  }

  // What is under the finger: the resize handle, a picture, or nothing
  private findGrip(point: ShirtPoint | null) {
    if (!point) return null;
    const { side } = point;
    const x = point.x * printCanvas.width;
    const y = point.y * printCanvas.height;
    const area = printBox(side, this.look.areas[side]);
    // The one on top comes first.
    const pictures = this.look.prints[side]
      .map((print) => ({
        print,
        box: pictureBox(area, print.placement, print.picture),
      }))
      .reverse();

    const selected = pictures.find(
      ({ print }) => print.id === this.look.selectedId,
    );
    const handle = selected && handlePoint(selected.box);
    const isOnHandle =
      handle !== undefined &&
      Math.hypot(x - handle.x, y - handle.y) < 24 * this.printScale;
    const found = isOnHandle
      ? selected
      : pictures.find(({ box }) => isOnPicture(box, x, y, 8 * this.printScale));
    return found ? { ...found, isOnHandle, side, x, y, area } : null;
  }

  private handleTouchStart = (event: TouchEvent) => {
    const [touch] = event.touches;
    if (touch && this.findGrip(this.findPoint(touch))) event.preventDefault();
  };

  private handlePointerDown = (event: PointerEvent) => {
    if (event.button > 0 || this.endDrag) return;
    const grip = this.findGrip(this.findPoint(event));
    if (grip) this.dragPicture(event, grip);
    else this.dragShirt(event);
  };

  private followPointer(
    { pointerId }: PointerEvent,
    onMove: (event: PointerEvent) => void,
    onEnd?: () => void,
  ) {
    const move = (event: PointerEvent) => {
      if (event.pointerId === pointerId) onMove(event);
    };
    const end = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      this.endDrag?.();
      onEnd?.();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    this.endDrag = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      this.endDrag = null;
    };
  }

  private dragPicture(
    event: PointerEvent,
    grip: NonNullable<ReturnType<ShirtStage["findGrip"]>>,
  ) {
    const { side, area, box, print, isOnHandle } = grip;
    const { placement } = print;
    this.events.onSelect(print.id);
    const startDistance =
      Math.hypot(grip.x - box.centerX, grip.y - box.centerY) || 1;
    this.goal = null;
    this.speed = 0;

    this.followPointer(event, (moved) => {
      const point = this.findPoint(moved);
      if (point?.side !== side) return;
      const x = point.x * printCanvas.width;
      const y = point.y * printCanvas.height;

      if (isOnHandle) {
        const distance = Math.hypot(x - box.centerX, y - box.centerY);
        this.events.onPlace(side, print.id, {
          widthPercent: (placement.widthPercent * distance) / startDistance,
        });
        return;
      }
      this.events.onPlace(side, print.id, {
        centerXPercent:
          placement.centerXPercent + ((x - grip.x) / area.width) * 100,
        centerYPercent:
          placement.centerYPercent + ((y - grip.y) / area.height) * 100,
      });
    });
  }

  private dragShirt(event: PointerEvent) {
    let { clientX: lastX, clientY: lastY } = event;
    let lastTime = performance.now();
    this.goal = null;
    this.speed = 0;

    this.followPointer(
      event,
      (moved) => {
        const now = performance.now();
        const turn = (moved.clientX - lastX) * 0.0105;
        const seconds = Math.max(0.008, (now - lastTime) / 1000);
        this.yaw += turn;
        this.pitch += (moved.clientY - lastY) * 0.003;
        this.pitch = Math.max(-0.3, Math.min(0.42, this.pitch));
        this.speed = this.speed * 0.5 + (turn / seconds) * 0.5;
        lastX = moved.clientX;
        lastY = moved.clientY;
        lastTime = now;
        this.noticeSide();
        this.draw();
      },
      () => {
        // It keeps turning only if the finger was still moving.
        const wasStill = performance.now() - lastTime > 90;
        this.speed =
          wasStill || prefersReducedMotion()
            ? 0
            : Math.max(-7, Math.min(7, this.speed));
        this.requestFrame();
      },
    );
  }
}
