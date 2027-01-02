import type { AdminOrder } from "../../../lib/adminOrders";
import type { Translate } from "../../../lib/language";

// Phones are saved as +251911…, but the owner may type 0911… with spaces.
const isPhoneFound = (phone: string, text: string) => {
  const digits = text.replace(/[\s+-]/g, "").replace(/^0/, "");
  return /^\d+$/.test(digits) && phone.includes(digits);
};

// The number and the place are found in English and in the owner's language.
export function isOrderFound(
  order: AdminOrder,
  searchText: string,
  t: Translate,
) {
  const text = searchText.trim().toLowerCase();
  const { orderNumber, customerName, subCity, landmark, phone } = order;

  return (
    [
      `QAL-${orderNumber}`,
      t("QAL-{number}", { number: orderNumber }),
      customerName,
      subCity,
      t(subCity),
      landmark,
    ].some((detail) => detail?.toLowerCase().includes(text)) ||
    isPhoneFound(phone, text)
  );
}
