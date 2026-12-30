import { PrintCard } from "./PrintCard";
import { shopPrints } from "./shopPrints";
import { UploadCard } from "./UploadCard";

export function PrintsSection() {
  return (
    <section className="page-width space-y-7 pt-14 pb-24">
      <h2 className="text-[clamp(34px,5.6cqw,72px)] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
        Pick a print,
        <br />
        make it yours
      </h2>

      {/* "Dense" lets small cards fill the gaps beside the large ones. */}
      <div className="grid grid-flow-dense grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4.5">
        {shopPrints.map((shopPrint) => (
          <PrintCard key={shopPrint.print.id} {...shopPrint} />
        ))}
        <UploadCard />
      </div>
    </section>
  );
}
