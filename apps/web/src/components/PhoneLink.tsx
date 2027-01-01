import { phoneLink } from "../lib/shop";

export function PhoneLink({ phone }: { phone: string }) {
  return (
    <a
      href={phoneLink(phone)}
      className="flex min-h-11 items-center hover:underline"
    >
      {phone}
    </a>
  );
}
