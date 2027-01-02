import { minWidthPercent } from "../../lib/placement";
import { buttonStyles } from "../buttonStyles";
import { AddPicture } from "./AddPicture";
import { BackgroundTools } from "./BackgroundTools";
import { PictureThumb } from "./PictureThumb";
import { PrintSize } from "./PrintSize";
import { quickPlaces } from "./quickPlaces";
import { RangeField } from "./RangeField";
import { AddWords } from "./words/AddWords";
import { ChangeWords } from "./words/ChangeWords";
import { type Design, maxPicturesOnSide } from "./useDesign";
import { useT } from "../../lib/language";

const toolStyle = `${buttonStyles.outline} min-h-11 flex-auto px-3 text-[15px] disabled:opacity-40`;

// The pictures on the side that is showing, and the tools for the selected one.
export function PictureTools({ design }: { design: Design }) {
  const t = useT();
  const { look, size, areas, areAreasLoading, selected, place } = design;
  const { side } = look;
  const prints = look.prints[side];

  return (
    <section className="space-y-5">
      {prints.length > 1 && (
        <div
          role="group"
          aria-label={t("Pictures on the {side}", { side: t(side) })}
          className="flex flex-wrap gap-3"
        >
          {prints.map((print, index) => (
            <PictureThumb
              key={print.id}
              print={print}
              label={t("Picture {number}", { number: index + 1 })}
              isSelected={print.id === selected?.id}
              onSelect={() => design.select(print.id)}
            />
          ))}
        </div>
      )}
      {selected && (
        <>
          <ChangeWords key={selected.id} design={design} print={selected} />
          <PrintSize
            print={selected}
            area={areas[side]}
            shirtSize={size}
            isLoading={areAreasLoading}
          />
          <div>
            <RangeField
              label={t("Size")}
              min={minWidthPercent}
              max={100}
              value={selected.placement.widthPercent}
              unit="%"
              onChange={(widthPercent) =>
                place(side, selected.id, { widthPercent })
              }
            />
            <RangeField
              label={t("Rotate picture")}
              min={-180}
              max={180}
              value={selected.placement.rotationDegrees}
              unit="°"
              onChange={(rotationDegrees) =>
                place(side, selected.id, { rotationDegrees })
              }
            />
          </div>

          <div
            role="group"
            aria-label={t("Quick places")}
            className="flex flex-wrap gap-2"
          >
            {quickPlaces[side].map(({ label, placement }) => (
              <button
                key={label}
                type="button"
                onClick={() => place(side, selected.id, placement)}
                className={toolStyle}
              >
                {t(label)}
              </button>
            ))}
          </div>

          {/* Words have no background. */}
          {!selected.words && (
            <BackgroundTools
              print={selected}
              onChange={(cutOut) =>
                design.changePrint(side, selected.id, { cutOut })
              }
            />
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={prints.length >= maxPicturesOnSide}
              onClick={() => design.copyPrint(selected)}
              className={toolStyle}
            >
              {t("Copy")}
            </button>
            {prints.length > 1 && (
              <button
                type="button"
                disabled={selected === prints.at(-1)}
                onClick={() => design.bringToFront(selected)}
                className={toolStyle}
              >
                {t("Bring to front")}
              </button>
            )}
            <button
              type="button"
              onClick={() => design.removePrint(selected.id)}
              className={`${buttonStyles.danger} min-h-11 flex-auto px-3 text-[15px]`}
            >
              {t("Remove")}
            </button>
          </div>
        </>
      )}

      {/* Most people add one thing, so its tools come first. */}
      <div className="space-y-3">
        <AddWords key={side} design={design} />
        <AddPicture design={design} />
      </div>
    </section>
  );
}
