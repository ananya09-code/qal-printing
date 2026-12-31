import { Link } from "@tanstack/react-router";

// The sections of the About page
const sections = [
  { hash: "how-it-works", label: "How it works" },
  { hash: "about", label: "About Qal" },
  { hash: "help", label: "Help" },
];

// The links in the footer. The menu only links to the top of the page.
export function InfoLinks({ className }: { className: string }) {
  // The router doesn't scroll if the address already ends with this section.
  const scrollTo = (hash: string) =>
    document.getElementById(hash)?.scrollIntoView();

  return sections.map(({ hash, label }) => (
    <Link
      key={hash}
      to="/about"
      hash={hash}
      activeOptions={{ includeHash: true }}
      className={className}
      onClick={() => scrollTo(hash)}
    >
      {label}
    </Link>
  ));
}
