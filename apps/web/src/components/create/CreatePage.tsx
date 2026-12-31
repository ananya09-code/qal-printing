import { useRef, useState } from "react";
import { allSizes } from "../../lib/adminShirts";
import { sendOrder } from "../../lib/orders";
import { ChoiceButtons } from "../ChoiceButtons";
import { OrderForm } from "../order/OrderForm";
import { OrderSent } from "../order/OrderSent";
import { QuantityField } from "../order/QuantityField";
import { PictureTools } from "./PictureTools";
import type { ShirtStage } from "./shirt-view/ShirtStage";
import { ShirtView } from "./shirt-view/ShirtView";
import type { Side } from "./shirt-view/shirtTypes";
import { type Design, useDesign } from "./useDesign";

// The API decides what is charged, in routes/orders/index.ts. Keep them equal.
const shirtPriceEtb = 1200;

const sides: Side[] = ["front", "back"];

// Why the shirt can't be ordered yet, in words for the customer
function findProblem({ look, areas, size, areAreasLoading }: Design) {
  const printed = sides.filter((side) => look.prints[side]);
  if (printed.length === 0) return "Add a picture to order this shirt.";
  if (areAreasLoading) return "Checking the print sizes…";
  const missing = printed.find((side) => !areas[side]);
  return missing
    ? `We can't print on the ${missing} of ${size} yet. Pick another size.`
    : null;
}

export function CreatePage() {
  const design = useDesign();
  const { look, size, areas, setColor, setSize, setSide, place } = design;
  const stageRef = useRef<ShirtStage>(null);
  const [quantity, setQuantity] = useState(1);
  const [orderNumber, setOrderNumber] = useState<number>();

  // Everything the order needs to know about the shirt
  async function finishShirt() {
    if (!stageRef.current) throw new Error("The shirt is still loading.");
    const { blob, ...previewSize } = await stageRef.current.takePreview();

    const prints = sides.flatMap((side) => {
      const print = look.prints[side];
      const area = areas[side];
      if (!print || !area) return [];
      return {
        side,
        ...print.placement,
        picture: print.picture,
        areaWidthCm: area.widthCm,
        areaHeightCm: area.heightCm,
      };
    });
    return {
      color: look.color,
      size,
      quantity,
      preview: { file: blob, ...previewSize },
      prints,
    };
  }

  if (orderNumber) {
    return <OrderSent title="We got your design" orderNumber={orderNumber} />;
  }

  return (
    <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="relative h-[62svh] min-h-90 bg-[#a9a69f] text-ink lg:sticky lg:top-0 lg:h-[calc(100svh-76px)]">
        <ShirtView
          look={look}
          stageRef={stageRef}
          onSideChange={setSide}
          onPlace={place}
        />
        <div
          role="group"
          aria-label="Side of the shirt"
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
              {side}
            </button>
          ))}
        </div>
        <p className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-sm font-semibold">
          Drag the shirt to turn it
        </p>
      </div>

      <div className="space-y-7 px-5 py-7 md:px-10 lg:px-7">
        <h1 className="text-[32px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
          Make your own shirt
        </h1>
        <ChoiceButtons
          label="Shirt color"
          options={["black", "white"]}
          chosen={look.color}
          onChoose={setColor}
        />
        <ChoiceButtons
          label="Shirt size"
          options={allSizes}
          chosen={size}
          onChoose={setSize}
        />
        <PictureTools design={design} />
        <OrderForm
          problem={findProblem(design)}
          totalEtb={quantity * shirtPriceEtb}
          sendingText="Sending your pictures…"
          send={async (details) => sendOrder(details, await finishShirt())}
          onSent={(orderNumber) => {
            setOrderNumber(orderNumber);
            window.scrollTo(0, 0);
          }}
        >
          <QuantityField quantity={quantity} onChange={setQuantity} />
        </OrderForm>
      </div>
    </main>
  );
}
