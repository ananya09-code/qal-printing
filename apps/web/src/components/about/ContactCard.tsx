import { shopContact } from "../../lib/shopContact";
import { PhoneLink } from "../PhoneLink";

export function ContactCard() {
  const { phone, openingHours } = shopContact;
  if (!phone && !openingHours) return null;

  return (
    <aside className="space-y-3 bg-gold px-6 py-6.5 text-ink">
      <h3 className="text-[28px] leading-tight font-black font-stretch-expanded tracking-[-0.03em] uppercase">
        Talk to us
      </h3>
      {phone && (
        <div className="text-xl font-bold">
          <PhoneLink phone={phone} />
        </div>
      )}
      {openingHours && <p>{openingHours}</p>}
    </aside>
  );
}
