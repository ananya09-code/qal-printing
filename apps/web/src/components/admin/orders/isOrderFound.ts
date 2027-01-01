import type { AdminOrder } from "../../../lib/adminOrders";
import { formatOrderNumber } from "../../../lib/orders";

// Phones are saved as +251911…, but the owner may type 0911… with spaces.
const isPhoneFound = (phone: string, text: string) => {
  const digits = text.replace(/[\s+-]/g, "").replace(/^0/, "");
  return /^\d+$/.test(digits) && phone.includes(digits);
};

export function isOrderFound(order: AdminOrder, searchText: string) {
  const text = searchText.trim().toLowerCase();
  const { orderNumber, customerName, subCity, landmark, phone } = order;

  return (
    [formatOrderNumber(orderNumber), customerName, subCity, landmark].some(
      (detail) => detail?.toLowerCase().includes(text),
    ) || isPhoneFound(phone, text)
  );
}
