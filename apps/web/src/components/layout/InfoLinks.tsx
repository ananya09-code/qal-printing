import { Link } from "@tanstack/react-router";

// The sections of the About page
const sections = [
  { hash: "how-it-works", label: "How it works" },
  { hash: "about", label: "About Qal" },
  { hash: "help", label: "Help" },
];

type InfoLinksProps = { className: string; onClick?: () => void };

// The same links for the menu and the footer.
export function InfoLinks({ className, onClick }: InfoLinksProps) {
  // The router doesn't scroll if the address already ends with this section.
  // The next frame comes after the phone menu has closed.
  function handleClick(hash: string) {
    onClick?.();
    requestAnimationFrame(() =>
      document.getElementById(hash)?.scrollIntoView(),
    );
  }

  return sections.map(({ hash, label }) => (
    <Link
      key={hash}
      to="/about"
      hash={hash}
      activeOptions={{ includeHash: true }}
      className={className}
      onClick={() => handleClick(hash)}
    >
      {label}
    </Link>
  ));
}
