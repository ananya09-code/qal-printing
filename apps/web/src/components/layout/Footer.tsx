import { Logo } from "./Logo";

const linkStyle = "flex min-h-10 items-center hover:underline";

// These pages do not exist yet.
// When you make each one, change its link to <Link to="...">.
export function Footer() {
  return (
    <footer className="relative border-t border-line bg-black pt-11 pb-8">
      <div className="page-width grid gap-5 md:grid-cols-4 md:gap-7">
        <div className="space-y-3">
          <Logo height="h-8.5" />
          <p className="text-sm text-pretty">
            Custom oversized shirts, printed in Addis Ababa.
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-5 md:col-span-2"
        >
          <div>
            <a href="/how-it-works" className={linkStyle}>
              How it works
            </a>
            <a href="/size-guide" className={linkStyle}>
              Size guide
            </a>
            <a href="/offers" className={linkStyle}>
              Offers
            </a>
            <a href="/about" className={linkStyle}>
              About Qal
            </a>
          </div>
          <div>
            <a href="/help" className={linkStyle}>
              Delivery
            </a>
            <a href="/help" className={linkStyle}>
              Returns
            </a>
            <a href="/help" className={linkStyle}>
              Privacy
            </a>
            <a href="/help" className={linkStyle}>
              Terms
            </a>
          </div>
        </nav>

        {/* Replace these with the shop's real contact details. */}
        <div className="space-y-3 text-sm">
          <p>[PHONE NUMBER]</p>
          <p>[INSTAGRAM] and [TIKTOK]</p>
        </div>
      </div>
    </footer>
  );
}
