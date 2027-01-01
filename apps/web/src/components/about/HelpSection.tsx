import { TibebStrip } from "../TibebStrip";
import { ContactCard } from "./ContactCard";

// Changing, returning, privacy and terms are not here yet.
// Add each one when the owner has decided the rules.
const questions = [
  {
    question: "How much is delivery?",
    answer:
      "It depends on where you are. We tell you the price when we call to confirm your order, before we print.",
  },
  {
    question: "Where do you deliver?",
    answer:
      "In Addis Ababa. Pick your sub-city when you order, and show us your place on the map.",
  },
  {
    question: "How do I pay?",
    answer:
      "With Telebirr. After you send your order, we show you where to send the money and the exact price. Pay in your Telebirr app, then type the transaction number on the same page. If we can't check the number, you can add a screenshot of the payment there. To pay later, save the link of that page and open it again.",
  },
  {
    question: "What picture prints best?",
    answer:
      "Use the largest PNG or JPG you have, up to 25 MB. The page tells you if your picture may print blurry.",
  },
];

export function HelpSection() {
  return (
    <section id="help">
      <TibebStrip height="h-11 md:h-15" />
      <div className="page-width grid gap-10 pt-14 pb-18 md:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] md:items-start md:gap-16 md:pt-20">
        <div className="space-y-6">
          <h2 className="text-[clamp(38px,6.9cqw,92px)] leading-[0.98] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
            Help
          </h2>
          <div className="border-b border-line">
            {questions.map(({ question, answer }, index) => (
              <details
                key={question}
                open={index === 0}
                className="group border-t border-line"
              >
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
                <p className="max-w-[62ch] pb-5 text-pretty">{answer}</p>
              </details>
            ))}
          </div>
        </div>
        <ContactCard />
      </div>
    </section>
  );
}
