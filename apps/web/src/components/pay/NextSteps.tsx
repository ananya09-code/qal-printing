import { useT } from "../../lib/language";

const steps = [
  "You pay for the shirts with Telebirr.",
  "We check the payment and call you.",
  "We print your order.",
  "You pay for delivery when it arrives.",
];

// What happens with the money, and when. Shown before and after ordering.
export function NextSteps({ hasPaid = false }) {
  const t = useT();

  return (
    <section className="space-y-2 rounded-md bg-charcoal p-4">
      <h3 className="font-bold">{t("What happens next")}</h3>
      <ol className="list-decimal space-y-1 pl-5">
        {steps.slice(hasPaid ? 1 : 0).map((step) => (
          <li key={step}>{t(step)}</li>
        ))}
      </ol>
    </section>
  );
}
