import type { Words } from "../../lib/savedDesigns";
import type { Placement } from "../../lib/placement";
import type { CutOut } from "./removeBackground";
import type { Picture } from "./readPicture";
import type { Color, Side } from "./shirt-view/shirtTypes";

// One picture on the shirt
export type Print = {
  id: string;
  picture: Picture;
  // Set when its background is removed
  cutOut: CutOut | null;
  placement: Placement;
  // Set when the picture is made of words
  words?: Words;
};

// What undo and redo change
export type DesignState = {
  color: Color;
  // Empty until the customer picks one
  size: string;
  // The last picture of each side is on top.
  prints: Record<Side, Print[]>;
};

export type DesignHistory = {
  now: DesignState;
  past: DesignState[];
  future: DesignState[];
  // The kind and time of the last change
  lastKind: string;
  lastTime: number;
};

export type DesignAction =
  | { type: "undo" }
  | { type: "redo" }
  | {
      type: "change";
      // Changes of one kind that follow each other quickly, as while dragging,
      // are undone together.
      kind: string;
      time: number;
      change: (before: DesignState) => DesignState;
    };

const maxSteps = 40;
const togetherMs = 800;

export const startHistory = (now: DesignState): DesignHistory => ({
  now,
  past: [],
  future: [],
  lastKind: "",
  lastTime: 0,
});

export function changeHistory(
  history: DesignHistory,
  action: DesignAction,
): DesignHistory {
  const { now, past, future } = history;

  if (action.type === "undo") {
    const before = past.at(-1);
    if (!before) return history;
    return {
      ...startHistory(before),
      past: past.slice(0, -1),
      future: [now, ...future],
    };
  }
  if (action.type === "redo") {
    const [next, ...later] = future;
    if (!next) return history;
    return { ...startHistory(next), past: [...past, now], future: later };
  }

  const { kind, time, change } = action;
  const isSameStep =
    kind === history.lastKind && time - history.lastTime < togetherMs;
  return {
    now: change(now),
    past: isSameStep ? past : [...past, now].slice(-maxSteps),
    future: [],
    lastKind: kind,
    lastTime: time,
  };
}
