import { useQuery } from "@tanstack/react-query";
import { useMemo, useReducer, useState } from "react";
import type { Words } from "../../lib/savedDesigns";
import { fitInArea, type Placement } from "../../lib/placement";
import { type PrintArea, printAreasQuery } from "../../lib/printAreas";
import {
  changeHistory,
  type DesignState,
  type Print,
  startHistory,
} from "./designHistory";
import type { Picture } from "./readPicture";
import type { AreaShape } from "./shirt-view/printBox";
import type { ShirtLook } from "./shirt-view/ShirtStage";
import type { Color, Side } from "./shirt-view/shirtTypes";

// The API has the same limit, in routes/orders/checkOrder.ts.
export const maxPicturesOnSide = 5;

export const startPlacement: Placement = {
  centerXPercent: 50,
  centerYPercent: 35,
  widthPercent: 60,
  rotationDegrees: 0,
};

export const emptyDesign: DesignState = {
  color: "black",
  size: "",
  prints: { front: [], back: [] },
};

// Only the shape for sizes the owner has not measured. Never shown as cm.
const usualShape = { widthCm: 3, heightCm: 4 };

const noAreas: PrintArea[] = [];

const fitAll = (prints: Print[], area: AreaShape) =>
  prints.map((print) => ({
    ...print,
    placement: fitInArea(print.placement, print.picture, area),
  }));

// Everything the customer has chosen for the shirt
export function useDesign(start: DesignState) {
  const [history, dispatch] = useReducer(changeHistory, start, startHistory);
  const { color, size, prints } = history.now;
  const [side, setSide] = useState<Side>("front");
  const [selectedId, setSelectedId] = useState<string>();
  const { data: printAreas = noAreas, isPending } = useQuery(printAreasQuery);

  // The owner's real print areas for this size, where measured
  const areas = useMemo(() => {
    const find = (side: Side) =>
      printAreas.find((area) => area.shirtSize === size && area.side === side);
    return { front: find("front"), back: find("back") };
  }, [printAreas, size]);

  // The pictures as they fit this shirt size. The history keeps them as the
  // customer placed them, so they grow back on a larger size.
  const front = useMemo(
    () => fitAll(prints.front, areas.front ?? usualShape),
    [prints.front, areas.front],
  );
  const back = useMemo(
    () => fitAll(prints.back, areas.back ?? usualShape),
    [prints.back, areas.back],
  );

  const shown = side === "front" ? front : back;
  const selected =
    shown.find((print) => print.id === selectedId) ?? shown.at(-1);
  const shownId = selected?.id;

  const look = useMemo<ShirtLook>(
    () => ({
      color,
      side,
      areas: {
        front: areas.front ?? usualShape,
        back: areas.back ?? usualShape,
      },
      prints: { front, back },
      selectedId: shownId,
    }),
    [color, side, areas, front, back, shownId],
  );

  const change = (kind: string, change: (before: DesignState) => DesignState) =>
    dispatch({ type: "change", kind, time: Date.now(), change });

  const changePrints = (
    kind: string,
    side: Side,
    changeSide: (before: Print[]) => Print[],
  ) =>
    change(kind, (before) => ({
      ...before,
      prints: { ...before.prints, [side]: changeSide(before.prints[side]) },
    }));

  function changePrint(side: Side, id: string, changes: Partial<Print>) {
    changePrints(`${id} ${Object.keys(changes)}`, side, (before) =>
      before.map((print) =>
        print.id === id ? { ...print, ...changes } : print,
      ),
    );
  }

  // Puts a picture on top of the side that is showing.
  function addPrint(print: Omit<Print, "id">) {
    const id = crypto.randomUUID();
    changePrints(`add ${id}`, side, (before) => [...before, { ...print, id }]);
    setSelectedId(id);
  }

  // Every size has a button. This one is off when the shirt has pictures on a
  // side that the owner has not measured for that size.
  const printedSides = (["front", "back"] as const).filter(
    (side) => prints[side].length > 0,
  );
  const canPrintOn = (size: string) => {
    const measured = printAreas.filter((area) => area.shirtSize === size);
    return printedSides.length === 0
      ? measured.length > 0
      : printedSides.every((side) =>
          measured.some((area) => area.side === side),
        );
  };

  return {
    // As the customer placed the pictures, before they are made to fit
    state: history.now,
    look,
    size,
    areas,
    areAreasLoading: isPending,
    canPrintOn,
    selected,
    select: setSelectedId,
    setSide,
    setColor: (color: Color) =>
      change("color", (before) => ({ ...before, color })),
    setSize: (size: string) =>
      change("size", (before) => ({ ...before, size })),

    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    undo: () => dispatch({ type: "undo" }),
    redo: () => dispatch({ type: "redo" }),

    addPicture: (picture: Picture, words?: Words) =>
      addPrint({ picture, words, cutOut: null, placement: startPlacement }),
    // An empty shirt. Undo brings everything back.
    startAgain: () => change("start again", () => emptyDesign),
    changePrint,
    place: (side: Side, id: string, changes: Partial<Placement>) =>
      changePrints(`${id} ${Object.keys(changes)}`, side, (before) =>
        before.map((print) =>
          print.id === id
            ? { ...print, placement: { ...print.placement, ...changes } }
            : print,
        ),
      ),
    // A bit lower and to the side, so both can be seen
    copyPrint: ({ id: _, placement, ...print }: Print) =>
      addPrint({
        ...print,
        placement: {
          ...placement,
          centerXPercent: placement.centerXPercent + 6,
          centerYPercent: placement.centerYPercent + 6,
        },
      }),
    bringToFront: (moved: Print) =>
      changePrints(`front ${moved.id}`, side, (before) => [
        ...before.filter((print) => print.id !== moved.id),
        ...before.filter((print) => print.id === moved.id),
      ]),
    removePrint: (id: string) =>
      changePrints(`remove ${id}`, side, (before) =>
        before.filter((print) => print.id !== id),
      ),
  };
}

export type Design = ReturnType<typeof useDesign>;
