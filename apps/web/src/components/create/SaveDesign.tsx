import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type RefObject, useState } from "react";
import { isDesignLine, putDesignInCart, useCart } from "../../lib/cart";
import { saveDesign, savedDesignQuery } from "../../lib/savedDesigns";
import { buttonStyles } from "../buttonStyles";
import { ErrorText } from "../ErrorText";
import { QuantityField } from "../order/QuantityField";
import { Spinner } from "../Spinner";
import { findDesignProblem } from "./findDesignProblem";
import { packDesign } from "./finishDesign";
import { ReadyTime } from "../ReadyTime";
import { DesignPrice } from "./DesignPrice";
import type { ShirtStage } from "./shirt-view/ShirtStage";
import type { Design } from "./useDesign";
import { useT, useErrorText } from "../../lib/language";

type SaveDesignProps = {
  design: Design;
  stageRef: RefObject<ShirtStage | null>;
  // Set when the customer came back to change a design in the cart
  editedId: string | undefined;
  // Called when it is in the cart
  onSaved: () => Promise<void>;
  // Called when something is missing. The page then shows where.
  onTooEarly: () => void;
};

// Puts the design in the cart, or saves the changes to one that is there.
export function SaveDesign(props: SaveDesignProps) {
  const errorText = useErrorText();
  const t = useT();
  const { design, stageRef, editedId, onSaved, onTooEarly } = props;
  const line = useCart()
    .filter(isDesignLine)
    .find((line) => line.designId === editedId);
  const [quantity, setQuantity] = useState(line?.quantity ?? 1);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const problem = findDesignProblem(design);
  const [isTooEarly, setIsTooEarly] = useState(false);

  const save = useMutation({
    // It works without internet.
    networkMode: "always",
    mutationFn: async () => {
      if (!stageRef.current) throw new Error("The shirt is still loading.");
      const { blob, ...size } = await stageRef.current.takePreview();
      const saved = packDesign(design.state, {
        id: editedId ?? crypto.randomUUID(),
        areas: design.areas,
        preview: { file: blob, ...size },
      });
      await saveDesign(saved);
      queryClient.setQueryData(savedDesignQuery(saved.id).queryKey, saved);
      putDesignInCart({ designId: saved.id, quantity });
      await onSaved().catch(console.error);
      await navigate({ to: "/cart" });
    },
  });

  return (
    <section className="space-y-5">
      <QuantityField quantity={quantity} onChange={setQuantity} />
      <ReadyTime className="font-semibold" />
      {save.isError && <ErrorText>{errorText(save.error)}</ErrorText>}
      <p className="text-sm text-muted">
        {t(
          "Your cart keeps this design on this device only. We get your pictures when you send the order.",
        )}
      </p>

      {/* Stays at the bottom of the screen, so the price is always there. */}
      <div className="sticky bottom-0 z-10 -mx-5 space-y-2 border-t border-line bg-ink px-5 py-3 md:-mx-10 md:px-10 lg:-mx-7 lg:px-7">
        {isTooEarly && problem && <ErrorText>{t(problem)}</ErrorText>}
        <div className="flex items-center justify-between gap-4">
          <DesignPrice prints={design.state.prints} quantity={quantity} />
          <button
            type="button"
            disabled={save.isPending}
            onClick={() => {
              setIsTooEarly(problem !== null);
              if (problem) onTooEarly();
              else save.mutate();
            }}
            className={`${buttonStyles.gold} min-h-13 flex-1 px-4 text-lg disabled:opacity-45`}
          >
            {save.isPending && <Spinner />}
            {save.isPending
              ? t("Saving…")
              : editedId
                ? t("Save changes")
                : t("Add to cart")}
          </button>
        </div>
      </div>
    </section>
  );
}
