import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { fitInArea, type Placement } from "../../lib/placement";
import { type PrintArea, printAreasQuery } from "../../lib/printAreas";
import type { Picture, Print } from "./readPicture";
import type { ShirtLook } from "./shirt-view/ShirtStage";
import type { Color, Side } from "./shirt-view/shirtTypes";

const startPlacement: Placement = {
  centerXPercent: 50,
  centerYPercent: 35,
  widthPercent: 60,
  rotationDegrees: 0,
};

// Only the shape for sizes the owner has not measured. Never shown as cm.
const usualShape = { widthCm: 3, heightCm: 4 };

const noAreas: PrintArea[] = [];

// Everything the customer has chosen for the shirt
export function useDesign() {
  const [color, setColor] = useState<Color>("black");
  const [size, setSize] = useState("L");
  const [side, setSide] = useState<Side>("front");
  // As the customer placed them. They may not fit another shirt size.
  const [placed, setPlaced] = useState<Partial<Record<Side, Print>>>({});
  const { data: printAreas = noAreas, isPending } = useQuery(printAreasQuery);

  // The owner's real print areas for this size, where measured
  const areas = useMemo(() => {
    const find = (side: Side) =>
      printAreas.find((area) => area.shirtSize === size && area.side === side);
    return { front: find("front"), back: find("back") };
  }, [printAreas, size]);

  const look = useMemo<ShirtLook>(() => {
    const shapes = {
      front: areas.front ?? usualShape,
      back: areas.back ?? usualShape,
    };
    const fit = (side: Side) => {
      const print = placed[side];
      return (
        print && {
          ...print,
          placement: fitInArea(print.placement, print.picture, shapes[side]),
        }
      );
    };
    return {
      color,
      side,
      areas: shapes,
      prints: { front: fit("front"), back: fit("back") },
    };
  }, [areas, placed, color, side]);

  return {
    look,
    size,
    areas,
    areAreasLoading: isPending,
    setColor,
    setSize,
    setSide,
    setPicture: (picture: Picture | undefined) =>
      setPlaced((before) => ({
        ...before,
        [side]: picture && {
          picture,
          placement: before[side]?.placement ?? startPlacement,
        },
      })),
    place: (side: Side, change: Partial<Placement>) =>
      setPlaced((before) => {
        const print = before[side];
        if (!print) return before;
        const placement = { ...print.placement, ...change };
        return { ...before, [side]: { ...print, placement } };
      }),
  };
}

export type Design = ReturnType<typeof useDesign>;
