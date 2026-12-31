import type { CustomerDetails } from "./orders";

// The name and address of a signed-in customer's last order. They stay in this
// browser, and signing in or out clears them, so the next person using it never
// sees them. Only use these in effects and event handlers.
type SavedDetails = Pick<
  CustomerDetails,
  "customerName" | "subCity" | "landmark"
>;

const storageKey = "qal-details";

// Storage can hold anything, or be turned off.
export function readDetails(): SavedDetails {
  let saved: Partial<Record<string, unknown>> | null = null;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
  } catch {
    // The customer types them again.
  }
  const read = (key: keyof SavedDetails) => {
    const value = saved?.[key];
    return typeof value === "string" ? value : "";
  };
  return {
    customerName: read("customerName"),
    subCity: read("subCity"),
    landmark: read("landmark"),
  };
}

export function rememberDetails(details: CustomerDetails) {
  const { customerName, subCity, landmark } = details;
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ customerName, subCity, landmark }),
    );
  } catch {
    // Without storage, the customer types them again next time.
  }
}

export function forgetDetails() {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // Nothing was saved.
  }
}
