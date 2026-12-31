const receiptLink = /ethiotelecom\.et\/receipt\/([a-z0-9]{8,14})\b/i;
const receiptNo = /^[a-z0-9]{8,14}$/i;

// Customers can type the transaction number, or paste the receipt link or the
// whole Telebirr message. Answers the number, or null if there is none.
export function readReceiptNo(sent: unknown) {
  const text = String(sent ?? "").slice(0, 2000);
  const typed = text.replace(/\s/g, "");
  const found =
    receiptLink.exec(text)?.[1] ?? (receiptNo.test(typed) ? typed : null);
  return found?.toUpperCase() ?? null;
}
