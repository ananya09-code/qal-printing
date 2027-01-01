import { Link } from "@tanstack/react-router";
import { type FormEvent, useRef, useState } from "react";
import { addToCart } from "../../lib/cart";
import { useT } from "../../lib/language";
import type { Shirt } from "../../lib/shirts";
import { buttonStyles } from "../buttonStyles";
import { ChoiceButtons } from "../create/ChoiceButtons";
import { DrawnCheck } from "../DrawnCheck";
import { QuantityField } from "../order/QuantityField";
import { ReadyTime } from "../ReadyTime";
import { WhichSize } from "../size-guide/WhichSize";

const buttonSize = "min-h-13 w-full px-6 text-lg";

// When there is only one to pick, it is picked already. "" is nothing yet.
const onlyOption = ([first = "", ...others]: string[]) =>
  others.length === 0 ? first : "";

export function AddToCart({ shirt }: { shirt: Shirt }) {
  const sizesLeft = shirt.sizes.filter(
    (size) => !shirt.soldOutSizes.includes(size),
  );
  const [color, setColor] = useState(onlyOption(shirt.colors));
  const [size, setSize] = useState(onlyOption(sizesLeft));
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [addedCount, setAddedCount] = useState(0);
  // True after pressing the button too early
  const [isTooEarly, setIsTooEarly] = useState(false);
  const choicesRef = useRef<HTMLDivElement>(null);
  const t = useT();

  if (!shirt.isInStock || sizesLeft.length === 0) {
    return <p className="text-lg font-bold">{t("Out of stock")}</p>;
  }
  // The shop leaves these out, but an old link can still open one.
  if (!shirt.photoId) {
    return (
      <p className="text-lg font-bold">{t("You can't order this one yet.")}</p>
    );
  }

  // A new choice is a new shirt, so "Go to the cart" goes away.
  const choose =
    <Value,>(set: (value: Value) => void) =>
    (value: Value) => {
      set(value);
      setIsAdded(false);
    };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!color || !size) {
      setIsTooEarly(true);
      choicesRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }
    addToCart({ shirtId: shirt.id, color, size, quantity });
    setIsAdded(true);
    setAddedCount((count) => count + 1);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div ref={choicesRef} className="space-y-7">
        {shirt.colors.length === 1 ? (
          <p className="text-[15px]">
            <b>{t("Color")}:</b> {t(color)}
          </p>
        ) : (
          <ChoiceButtons
            label={t("Shirt color")}
            options={shirt.colors}
            chosen={color}
            problem={isTooEarly && !color ? t("Pick a color first") : null}
            format={(option) => t(option)}
            onChoose={choose(setColor)}
          />
        )}
        <ChoiceButtons
          label={t("Shirt size")}
          options={shirt.sizes}
          offOptions={shirt.soldOutSizes}
          chosen={size}
          link={<WhichSize />}
          problem={isTooEarly && !size ? t("Pick a size first") : null}
          onChoose={choose(setSize)}
        />
      </div>
      <QuantityField quantity={quantity} onChange={choose(setQuantity)} />

      <div className="space-y-3">
        <div role="status" className="space-y-3 empty:hidden">
          {isAdded && (
            <>
              <p
                // Starts again after "Add again"
                key={addedCount}
                className="flex animate-rise-in items-center justify-center gap-2 font-bold"
              >
                <DrawnCheck className="size-6" />
                {t("It is in your cart.")}
              </p>
              <Link to="/cart" className={`${buttonStyles.gold} ${buttonSize}`}>
                {t("Go to the cart")}
              </Link>
            </>
          )}
        </div>
        <button
          type="submit"
          className={`${isAdded ? buttonStyles.outline : buttonStyles.gold} ${buttonSize}`}
        >
          {t(isAdded ? "Add again" : "Add to cart")}
        </button>
      </div>
      <div className="space-y-1 text-sm text-muted">
        <ReadyTime className="font-semibold text-paper" />
        <p>
          {t(
            "You pay for the shirts after you send the order. Then we call you to confirm it.",
          )}
        </p>
      </div>
    </form>
  );
}
