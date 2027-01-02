import { Link } from "@tanstack/react-router";
import { dateLocale } from "../../lib/formatDay";
import { useLanguage, useT } from "../../lib/language";
import { ContactCard } from "../about/ContactCard";
import { TibebStrip } from "../TibebStrip";
import { PrivacySection } from "./PrivacySection";
import { TermsSection } from "./TermsSection";

// Change this day whenever the text of this page changes.
const lastChanged = new Date("2027-01-02T12:00:00+03:00");

const sections = [
  ["privacy", "Privacy"],
  ["terms", "Terms"],
] as const;

// Two sections, each with its own link: #privacy and #terms. The text says what
// the code really does, so change it when the code changes.
export function PrivacyPage() {
  const t = useT();
  const language = useLanguage();

  return (
    <main>
      <div className="page-width space-y-6 pt-7 pb-12 lg:pt-10">
        <h1 className="text-[40px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] text-balance uppercase md:text-[64px]">
          {t("Privacy and terms")}
        </h1>
        <p className="max-w-[62ch] text-lg text-pretty">
          {t(
            "What we know about you, who gets it, and how an order works, in simple words.",
          )}
        </p>
        <nav aria-label={t("On this page")} className="flex flex-wrap gap-2">
          {sections.map(([id, name]) => (
            <Link
              key={id}
              to="/privacy-and-terms"
              hash={id}
              className="flex min-h-11 items-center rounded-md border-[1.5px] border-field px-4 font-bold hover:bg-paper hover:text-ink"
            >
              {t(name)}
            </Link>
          ))}
        </nav>
      </div>
      <TibebStrip height="h-8 md:h-11" />

      <div className="page-width grid gap-12 pt-12 pb-18 md:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] md:items-start md:gap-16">
        <div className="space-y-16">
          <PrivacySection />
          <TermsSection />
          <p className="text-sm text-muted">
            {t("Last changed: {day}", {
              day: lastChanged.toLocaleDateString(dateLocale(language), {
                day: "numeric",
                month: "long",
                year: "numeric",
              }),
            })}
          </p>
        </div>
        <ContactCard />
      </div>
    </main>
  );
}
