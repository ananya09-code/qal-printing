import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import {
  adminPrintAreasQuery,
  type PrintArea,
  savePrintAreas,
} from "../../../lib/adminPrintAreas";
import { allSizes } from "../../../lib/adminShirts";
import { buttonStyles } from "../../buttonStyles";
import { DoneText } from "../../DoneText";
import { ErrorText } from "../../ErrorText";
import { Spinner } from "../../Spinner";
import { CheckboxField } from "../shirts/form/CheckboxField";
import { useLeaveWarning } from "../useLeaveWarning";
import { AreaFields } from "./AreaFields";
import {
  type AreaInput,
  copyFrontToBack,
  findSizeWarning,
  fromInputs,
  toInputs,
} from "./areaInputs";
import { useT, useErrorText } from "../../../lib/language";

const isSame = (a: AreaInput[], b: AreaInput[]) =>
  JSON.stringify(a) === JSON.stringify(b);

export function SizesForm({ savedAreas }: { savedAreas: PrintArea[] }) {
  const errorText = useErrorText();
  const t = useT();
  const saved = toInputs(savedAreas);
  const [inputs, setInputs] = useState(saved);
  const [isBackSame, setIsBackSame] = useState(() =>
    isSame(saved, copyFrontToBack(saved)),
  );
  const hasChanged = !isSame(inputs, saved);
  const { leaveDialog } = useLeaveWarning(hasChanged);
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: () => savePrintAreas(fromInputs(inputs)),
    onSuccess: () => queryClient.invalidateQueries(adminPrintAreasQuery),
  });

  function change(next: AreaInput[], isBackSame: boolean) {
    setInputs(isBackSame ? copyFrontToBack(next) : next);
    saveMutation.reset();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    saveMutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-190 space-y-4">
      <CheckboxField
        label={t("The back is the same as the front")}
        hint={t("Then you only fill in the front.")}
        checked={isBackSame}
        onChange={(checked) => {
          setIsBackSame(checked);
          change(inputs, checked);
        }}
      />
      <div className="divide-y divide-line border-y border-line">
        {allSizes.map((shirtSize) => {
          const warning = findSizeWarning(inputs, shirtSize, t);
          return (
            <section
              key={shirtSize}
              className="grid gap-4 py-5 sm:grid-cols-[64px_1fr_1fr] sm:gap-x-8"
            >
              <h2 className="text-2xl font-black font-stretch-expanded">
                {shirtSize}
              </h2>
              {inputs.map(
                (area, index) =>
                  area.shirtSize === shirtSize &&
                  !(isBackSame && area.side === "back") && (
                    <AreaFields
                      key={area.side}
                      area={area}
                      onChange={(changed) =>
                        change(inputs.with(index, changed), isBackSame)
                      }
                    />
                  ),
              )}
              {warning && (
                <p className="font-semibold text-error sm:col-start-2 sm:col-end-4">
                  {warning}
                </p>
              )}
            </section>
          );
        })}
      </div>

      <div
        className={
          hasChanged
            ? "sticky bottom-0 z-10 -mx-5 border-t border-field bg-ink px-5 py-3 md:mx-0 md:px-0"
            : ""
        }
      >
        {saveMutation.isError && (
          <ErrorText>{errorText(saveMutation.error)}</ErrorText>
        )}
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={!hasChanged || saveMutation.isPending}
            className={`${hasChanged ? buttonStyles.gold : buttonStyles.outline} min-h-12.5 px-6 disabled:opacity-45`}
          >
            {saveMutation.isPending && <Spinner />}
            {saveMutation.isPending ? t("Saving…") : t("Save print sizes")}
          </button>
          <p role="status" className="font-semibold">
            {hasChanged && !saveMutation.isPending && t("Not saved yet.")}
            {!hasChanged && saveMutation.isSuccess && (
              <DoneText>{t("Print sizes saved.")}</DoneText>
            )}
          </p>
        </div>
      </div>
      {leaveDialog}
    </form>
  );
}
