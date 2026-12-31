import { type AdminOrder, paymentPictureLink } from "../../../lib/adminOrders";

type Pictures = NonNullable<AdminOrder["payment"]>["pictures"];

// The customer's screenshots and receipts. Each one opens in a new tab.
export function PaymentPictures({ pictures }: { pictures: Pictures }) {
  return (
    <ul className="flex flex-wrap gap-3 py-2">
      {pictures.map(({ id, fileType }, index) => (
        <li key={id}>
          <a
            href={paymentPictureLink(id)}
            target="_blank"
            rel="noreferrer"
            className="flex h-40 min-w-24 items-center justify-center overflow-hidden rounded border border-field bg-ink font-bold hover:border-gold"
          >
            {fileType === "application/pdf" ? (
              <span className="px-3 underline">Open PDF {index + 1}</span>
            ) : (
              <img
                src={paymentPictureLink(id)}
                alt={`Open payment picture ${index + 1}`}
                loading="lazy"
                className="h-full max-w-60 object-contain"
              />
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
