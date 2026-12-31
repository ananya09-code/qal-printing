export function PhoneLink({ phone }: { phone: string }) {
  return (
    <a
      href={`tel:${phone.replace(/[^+\d]/g, "")}`}
      className="flex min-h-11 items-center hover:underline"
    >
      {phone}
    </a>
  );
}
