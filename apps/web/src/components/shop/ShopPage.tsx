import { TibebStrip } from "../TibebStrip";
import { ShopHero } from "./hero/ShopHero";
import { PrintsSection } from "./prints/PrintsSection";

export function ShopPage() {
  return (
    <main className="@container">
      <ShopHero />
      <PrintsSection />
      <TibebStrip height="h-8 md:h-11" />
    </main>
  );
}
