import type { CustomerOrder } from "../../lib/account";

const steps = ["Placed", "Printing", "Ready", "Delivered"];

// How many steps are reached, and what happens now. Cancelled orders have none.
const progress: Record<
  CustomerOrder["status"],
  { reached: number; text: string }
> = {
  placed: { reached: 1, text: "We will call you to confirm it." },
  confirmed: { reached: 1, text: "It is confirmed. We will print it soon." },
  printing: { reached: 2, text: "We are printing it now." },
  ready: { reached: 3, text: "It is printed and ready to go." },
  on_the_way: { reached: 3, text: "It is on the way to you." },
  delivered: { reached: 4, text: "It was delivered." },
  cancelled: { reached: 0, text: "This order was cancelled." },
};

export function OrderSteps({ status }: { status: CustomerOrder["status"] }) {
  const { reached, text } = progress[status];
  if (reached === 0) return <p className="font-semibold text-error">{text}</p>;

  return (
    <div className="space-y-2">
      <ol className="grid grid-cols-4 gap-1.5">
        {steps.map((step, index) => (
          <li
            key={step}
            aria-current={index === reached - 1 ? "step" : undefined}
            className={`border-t-4 pt-1.5 text-sm font-bold ${index < reached ? "border-gold" : "border-line text-muted"}`}
          >
            {step}
          </li>
        ))}
      </ol>
      <p>{text}</p>
    </div>
  );
}
