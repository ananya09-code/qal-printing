import type { ReactNode } from "react";
import { useFormatPrice } from "../../lib/formatPrice";
import { useT } from "../../lib/language";
import { useShop, useShopTexts } from "../../lib/shop";
import { PhoneLink } from "../PhoneLink";
import { TibebStrip } from "../TibebStrip";
import { ContactCard } from "./ContactCard";

type Question = { question: string; answer: ReactNode };

const paySteps = [
  "Send your order. We show you our Telebirr number and the exact price.",
  "Open your Telebirr app and send the money.",
  "Copy the transaction number from the Telebirr message.",
  'Type it on the same page and press "I have paid".',
  "No number? Add a screenshot of the payment instead.",
];

// The answers about time, exchange and money back come from the owner, on
// /admin/settings. A question without an answer is left out.
function useQuestions() {
  const formatPrice = useFormatPrice();
  const shop = useShop();
  const texts = useShopTexts();
  const t = useT();
  const prices = shop?.deliveryPrices ?? [];

  const questions: Question[] = [
    {
      question: t("How do I pay?"),
      answer: (
        <>
          <ol className="list-decimal space-y-2 pl-6">
            {paySteps.map((step) => (
              <li key={step}>{t(step)}</li>
            ))}
          </ol>
          <p className="pt-3">
            {t(
              'To pay later, open My orders on the same phone and press "Pay now".',
            )}
          </p>
        </>
      ),
    },
    {
      question: t("How much is delivery?"),
      answer: (
        <>
          {prices.length > 0 && (
            <ul className="max-w-90 pb-3">
              {prices.map(({ subCity, priceEtb }) => (
                <li
                  key={subCity}
                  className="flex justify-between border-b border-line py-1.5"
                >
                  <span>{t(subCity)}</span>
                  <b>{priceEtb === 0 ? t("Free") : formatPrice(priceEtb)}</b>
                </li>
              ))}
            </ul>
          )}
          <p>
            {t(
              prices.length > 0
                ? "You pay for delivery when the shirt arrives. For other places, we tell you the price when we call."
                : "It depends on where you are. We tell you the price when we call to confirm your order, before we print.",
            )}
          </p>
        </>
      ),
    },
    {
      question: t("Where do you deliver?"),
      answer: t(
        "In Addis Ababa. Pick your sub-city when you order, and show us your place on the map.",
      ),
    },
    {
      question: t("What picture prints best?"),
      answer: t(
        "Use the largest PNG or JPG you have, up to 25 MB. The page tells you if your picture may print blurry.",
      ),
    },
  ];

  if (shop?.readyDays) {
    questions.unshift({
      question: t("How long does it take?"),
      answer: t(
        shop.readyDays === 1
          ? "It comes to your door in 1 day."
          : "It comes to your door in {days} days.",
        { days: shop.readyDays },
      ),
    });
  }
  const rules = [
    [t("The size is wrong. Can I exchange it?"), texts.exchangeRule],
    [t("What if the print is bad?"), texts.badPrintRule],
    [t("Can I get my money back?"), texts.refundRule],
  ] as const;
  for (const [question, answer] of rules) {
    if (answer) questions.push({ question, answer });
  }
  if (shop?.phone) {
    questions.push({
      question: t("How do I reach you?"),
      answer: (
        <>
          <PhoneLink phone={shop.phone} />
          {texts.openingHours}
        </>
      ),
    });
  }
  return questions;
}

export function HelpSection() {
  const questions = useQuestions();
  const t = useT();

  return (
    <section id="help">
      <TibebStrip height="h-11 md:h-15" />
      <div className="page-width grid gap-10 pt-14 pb-18 md:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] md:items-start md:gap-16 md:pt-20">
        <div className="space-y-6">
          <h2 className="text-[clamp(38px,6.9cqw,92px)] leading-[0.98] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
            {t("Help")}
          </h2>
          <div className="border-b border-line">
            {questions.map(({ question, answer }) => (
              <details key={question} className="group border-t border-line">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-[19px] font-bold [&::-webkit-details-marker]:hidden">
                  {question}
                  <span
                    aria-hidden="true"
                    className="text-[26px] font-medium group-open:hidden"
                  >
                    +
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden text-[26px] font-medium group-open:inline"
                  >
                    −
                  </span>
                </summary>
                <div className="max-w-[62ch] pb-5 text-pretty whitespace-pre-line">
                  {answer}
                </div>
              </details>
            ))}
          </div>
        </div>
        <ContactCard />
      </div>
    </section>
  );
}
