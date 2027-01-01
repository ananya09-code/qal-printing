import { Link } from "@tanstack/react-router";
import { useT } from "../../lib/language";
import { AboutSection } from "./AboutSection";
import { HelpSection } from "./HelpSection";
import { HowItWorksSection } from "./HowItWorksSection";

const sections = [
  ["how-it-works", "How it works"],
  ["about", "About"],
  ["help", "Help"],
] as const;

// Three sections, each with its own link: #how-it-works, #about and #help.
export function AboutPage() {
  const t = useT();

  return (
    <main className="@container">
      <nav
        aria-label={t("On this page")}
        className="page-width flex flex-wrap gap-2 pt-5"
      >
        {sections.map(([id, name]) => (
          <Link
            key={id}
            to="/about"
            hash={id}
            className="flex min-h-11 items-center rounded-md border-[1.5px] border-field px-4 font-bold hover:bg-paper hover:text-ink"
          >
            {t(name)}
          </Link>
        ))}
      </nav>
      <HowItWorksSection />
      <AboutSection />
      <HelpSection />
    </main>
  );
}
