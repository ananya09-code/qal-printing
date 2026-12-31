import { AboutSection } from "./AboutSection";
import { HelpSection } from "./HelpSection";
import { HowItWorksSection } from "./HowItWorksSection";

// Three sections, each with its own link: #how-it-works, #about and #help.
export function AboutPage() {
  return (
    <main className="@container">
      <HowItWorksSection />
      <AboutSection />
      <HelpSection />
    </main>
  );
}
