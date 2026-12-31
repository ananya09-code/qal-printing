import type { Placement } from "../../lib/placement";
import type { Side } from "./shirt-view/shirtTypes";

type QuickPlace = { label: string; placement: Partial<Placement> };

const center: QuickPlace = {
  label: "Center",
  placement: { centerXPercent: 50, centerYPercent: 40, rotationDegrees: 0 },
};
// As large as fits
const large: QuickPlace = {
  label: "Large",
  placement: {
    centerXPercent: 50,
    centerYPercent: 50,
    widthPercent: 100,
    rotationDegrees: 0,
  },
};

const small = { widthPercent: 26, rotationDegrees: 0 };

export const quickPlaces: Record<Side, QuickPlace[]> = {
  front: [
    center,
    {
      // The wearer's left, which is on the right of the screen
      label: "Left chest",
      placement: { ...small, centerXPercent: 80, centerYPercent: 12 },
    },
    large,
  ],
  back: [
    center,
    {
      label: "Under the neck",
      placement: { ...small, centerXPercent: 50, centerYPercent: 8 },
    },
    large,
  ],
};
