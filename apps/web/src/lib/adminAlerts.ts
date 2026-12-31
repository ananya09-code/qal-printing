import { api } from "./api";

// Sends a message to the owner's Telegram. The error says what to fix.
export async function sendTestAlert() {
  const res = await api.api.admin.alerts.test.$post();
  if (!res.ok) throw new Error((await res.json()).error);
}
