import { Link } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { addToCart } from "../../lib/cart";
import type { Shirt } from "../../lib/shirts";
import { buttonStyles } from "../buttonStyles";
import { ChoiceButtons } from "../create/ChoiceButtons";
import { QuantityField } from "../order/QuantityField";

// When there is only one to pick, it is picked already. "" is nothing yet.
const onlyOption = ([first = "", ...others]: string[]) =>
  others.length === 0 ? first : "";

export function AddToCart({ shirt }: { shirt: Shirt }) {
  const [color, setColor] = useState(onlyOption(shirt.colors));
  const [size, setSize] = useState(onlyOption(shirt.sizes));
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  if (!shirt.isInStock) {
    return <p className="text-lg font-bold">Out of stock</p>;
  }
  // The shop leaves these out, but an old link can still open one.
  if (!shirt.photoId) {
    return <p className="text-lg font-bold">You can't order this one yet.</p>;
  }

  // A new choice is a new shirt, so "In your cart" goes away.
  const choose =
    <Value,>(set: (value: Value) => void) =>
    (value: Value) => {
      set(value);
      setIsAdded(false);
    };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!color || !size) return;
    addToCart({ shirtId: shirt.id, color, size, quantity });
    setIsAdded(true);
  }

  const missing = !color ? "Pick a color" : !size ? "Pick a size" : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <ChoiceButtons
        label="Shirt color"
        options={shirt.colors}
        chosen={color}
        onChoose={choose(setColor)}
      />
      <ChoiceButtons
        label="Shirt size"
        options={shirt.sizes}
        chosen={size}
        onChoose={choose(setSize)}
      />
      <QuantityField quantity={quantity} onChange={choose(setQuantity)} />

      <div className="space-y-3">
        <button
          type="submit"
          disabled={missing !== null}
          className={`${buttonStyles.gold} min-h-13 w-full px-6 text-lg disabled:opacity-45`}
        >
          {missing ?? (isAdded ? "Add again" : "Add to cart")}
        </button>
        <div role="status">
          {isAdded && (
            <Link
              to="/cart"
              className={`${buttonStyles.outline} min-h-13 w-full px-6 text-lg`}
            >
              In your cart. Go to the cart
            </Link>
          )}
        </div>
      </div>
      <p className="text-sm text-muted">
        You pay after you send the order. We call you to confirm it and the
        delivery price.
      </p>
    </form>
  );
}
