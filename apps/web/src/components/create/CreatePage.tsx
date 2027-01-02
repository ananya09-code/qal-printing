import { RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { ChoiceButtons } from "./ChoiceButtons";
import type { DesignState } from "./designHistory";
import { PictureTools } from "./PictureTools";
import { SaveDesign } from "./SaveDesign";
import { SizeChoice } from "./SizeChoice";
import { UndoButtons } from "./UndoButtons";
import type { ShirtStage } from "./shirt-view/ShirtStage";
import { ShirtView } from "./shirt-view/ShirtView";
import type { Side } from "./shirt-view/shirtTypes";
import { useAutosave } from "./useAutosave";
import { useDesign } from "./useDesign";
import { useT } from "../../lib/language";

const sides: Side[] = ["front", "back"];

type CreatePageProps = {
  start: DesignState;
  // The design in the cart that is being changed, if there is one
  editedId: string | undefined;
};

export function CreatePage({ start, editedId }: CreatePageProps) {
  const t = useT();
  const design = useDesign(start);
  const { look, size, setColor, setSide, select, place, selected } = design;
  const stageRef = useRef<ShirtStage>(null);
  const sizeRef = useRef<HTMLDivElement>(null);
  const [isTooEarly, setIsTooEarly] = useState(false);
  const autosave = useAutosave(design.state, editedId);
  const isEmpty =
    look.prints.front.length === 0 && look.prints.back.length === 0;

  return (
    <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_420px]">
      {/* On phones, the shirt stays on the screen while the tools move under it.
          On a phone that lies on its side, there is no room for that. */}
      <div className="always-dark relative z-10 h-[44svh] min-h-72 bg-[#a9a69f] text-ink max-lg:portrait:sticky max-lg:portrait:top-0 lg:sticky lg:top-0 lg:h-[calc(100svh-76px)]">
        <ShirtView
          look={look}
          stageRef={stageRef}
          onSideChange={setSide}
          onSelect={select}
          onPlace={place}
        />
        <div
          role="group"
          aria-label={t("Side of the shirt")}
          className="absolute top-3 left-1/2 flex -translate-x-1/2 overflow-hidden rounded-md bg-ink text-paper"
        >
          {sides.map((side) => (
            <button
              key={side}
              type="button"
              aria-pressed={look.side === side}
              onClick={() => setSide(side)}
              className="min-h-11 px-4.5 font-bold capitalize aria-pressed:bg-gold aria-pressed:text-ink"
            >
              {t(side)}
            </button>
          ))}
        </div>
        <UndoButtons design={design} />
        <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#a9a69f]/85 px-3 py-1.5 text-center text-sm font-semibold text-balance">
          {selected
            ? t(
                "Drag the picture to move it. Pull the gold dot to make it bigger.",
              )
            : t("Drag the shirt to turn it")}
        </p>
      </div>

      <div className="space-y-7 px-5 pt-5 md:px-10 lg:px-7 lg:pt-7">
        <div className="space-y-1">
          <h1 className="text-[26px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase lg:text-[32px]">
            {editedId ? t("Change your shirt") : t("Make your own shirt")}
          </h1>
          <div className="flex min-h-11 items-center justify-between gap-4 text-sm">
            <p role="status" className="text-muted">
              {autosave.status === "failed"
                ? t(
                    "This browser can't keep your design. Put it in the cart before you leave.",
                  )
                : isEmpty
                  ? t("Add words or a picture.")
                  : t("Saved on this device.")}
            </p>
            {!editedId && !isEmpty && (
              <button
                type="button"
                onClick={design.startAgain}
                className="flex min-h-11 shrink-0 items-center gap-1.5 font-semibold underline hover:text-gold"
              >
                <RotateCcw size={16} aria-hidden="true" />
                {t("Start again")}
              </button>
            )}
          </div>
        </div>

        <PictureTools design={design} />
        <ChoiceButtons
          label={t("Shirt color")}
          options={["black", "white"]}
          chosen={look.color}
          format={t}
          onChoose={setColor}
        />
        <div ref={sizeRef} className="scroll-mt-[48svh] lg:scroll-mt-8">
          <SizeChoice design={design} isMissing={isTooEarly} />
        </div>
        <SaveDesign
          design={design}
          stageRef={stageRef}
          editedId={editedId}
          onSaved={autosave.stop}
          onTooEarly={() => {
            setIsTooEarly(true);
            if (isEmpty || size) return;
            sizeRef.current?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      </div>
    </main>
  );
}
