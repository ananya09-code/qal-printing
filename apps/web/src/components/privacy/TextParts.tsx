import type { ReactNode } from "react";
import { useT } from "../../lib/language";

type PartProps = { title: string; children: ReactNode };

// One of the two halves of the page. The id is for links such as #terms.
export function Half({ id, title, children }: PartProps & { id: string }) {
  const t = useT();
  return (
    <section id={id} className="scroll-mt-6 space-y-9">
      <h2 className="text-[32px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase md:text-[44px]">
        {t(title)}
      </h2>
      {children}
    </section>
  );
}

export function Part({ title, children }: PartProps) {
  const t = useT();
  return (
    <section className="max-w-[62ch] space-y-3 text-pretty">
      <h3 className="text-xl font-extrabold">{t(title)}</h3>
      {children}
    </section>
  );
}

// Names with what we say about each, as pairs of English sentences
export function Facts({ facts }: { facts: readonly (readonly string[])[] }) {
  const t = useT();
  return (
    <dl className="border-b border-line">
      {facts.map(([name = "", text = ""]) => (
        <div key={name} className="space-y-1 border-t border-line py-3">
          <dt className="font-bold">{t(name)}</dt>
          <dd>{t(text)}</dd>
        </div>
      ))}
    </dl>
  );
}
