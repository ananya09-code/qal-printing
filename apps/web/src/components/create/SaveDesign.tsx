import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type RefObject, useState } from "react";
import { isDesignLine, putDesignInCart, useCart } from "../../lib/cart";
import { formatPrice } from "../../lib/formatPrice";
import {
  designPriceEtb,
  saveDesign,
  savedDesignQuery,
} from "../../lib/savedDesigns";
import { buttonStyles } from "../buttonStyles";
import { QuantityField } from "../order/QuantityField";
import { findDesignProblem } from "./findDesignProblem";
import { packDesign } from "./finishDesign";
import type { ShirtStage } from "./shirt-view/ShirtStage";
import type { Design } from "./useDesign";

type SaveDesignProps = {
  design: Design;
  stageRef: RefObject<ShirtStage | null>;
  // Set when the customer came back to change a design in the cart
  editedId: string | undefined;
};

// Puts the design in the cart, or saves the changes to one that is there.
export function SaveDesign({ design, stageRef, editedId }: SaveDesignProps) {
  const line = useCart()
    .filter(isDesignLine)
    .find((line) => line.designId === editedId);
  const [quantity, setQuantity] = useState(line?.quantity ?? 1);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const problem = findDesignProblem(design);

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
      await navigate({ to: "/cart" });
    },
  });

  return (
    <section className="space-y-5">
      <QuantityField quantity={quantity} onChange={setQuantity} />
      <p className="flex justify-between border-t border-line pt-4 text-xl font-extrabold">
        <span>Total</span>
        <span>{formatPrice(quantity * designPriceEtb)}</span>
      </p>
      {problem && <p className="font-semibold">{problem}</p>}
      {save.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {save.error.message}
        </p>
      )}
      <button
        type="button"
        disabled={problem !== null || save.isPending}
        onClick={() => save.mutate()}
        className={`${buttonStyles.gold} min-h-13 w-full px-6 text-lg disabled:opacity-45`}
      >
        {save.isPending ? "Saving…" : editedId ? "Save changes" : "Add to cart"}
      </button>
      <p className="text-sm text-muted">
        Your cart keeps this design on this device only. We get your pictures
        when you send the order.
      </p>
    </section>
  );
}
