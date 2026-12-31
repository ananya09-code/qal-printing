import type { PaymentProblem } from "../db/schema.ts";
import { env } from "../env.ts";

type Expected = {
  receiverName: string;
  receiverAccount: string;
  amountEtb: number;
  orderedAt: Date;
};

export type CheckedReceipt = {
  receiptNo: string;
  // Null when the receipt pays for the order
  problem: PaymentProblem | null;
  paidEtb: number | null;
};

const longestWaitMs = 25_000;
// Telebirr's clock and ours can differ a little.
const allowedClockMs = 5 * 60 * 1000;

// "31-12-2026 18:05:00" in Ethiopian time
function readPaymentDate(value: unknown) {
  const match = /^(\d\d)-(\d\d)-(\d{4}) (\d\d:\d\d:\d\d)$/.exec(String(value));
  if (!match) return null;
  const [, day, month, year, time] = match;
  const date = new Date(`${year}-${month}-${day}T${time}+03:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

// "ok" from links.et only means that the receipt is real. Whether it pays for
// this order is decided here. Anything unclear goes to the owner.
function findProblem(answer: any, orderedAt: Date): PaymentProblem | null {
  const { receipt, receiverCheck, amountCheck } = answer;

  if (receiverCheck?.match === false) return "wrong_receiver";
  // Telebirr can hide most of the account number, and then many accounts fit.
  // The name must match too, unless the whole number is there.
  const account = String(receiverCheck?.receiver?.account ?? "");
  const isWholeAccount = account !== "" && !account.includes("*");
  const isReceiverSure =
    receiverCheck?.match === true &&
    (receiverCheck.name === "match" ||
      (receiverCheck.account === "match" && isWholeAccount));
  if (!isReceiverSure) return "unclear_receiver";

  if (String(receipt.transactionStatus).toLowerCase() !== "completed") {
    return "not_completed";
  }
  if (amountCheck?.result === "under") return "too_little";
  if (amountCheck?.result === "over") return "too_much";
  if (amountCheck?.result !== "exact") return "not_checked";

  // An older payment was for something else.
  const paidAt = readPaymentDate(receipt.paymentDate);
  if (!paidAt || paidAt.getTime() < orderedAt.getTime() - allowedClockMs) {
    return "wrong_date";
  }
  return null;
}

// Asks links.et about a Telebirr receipt. Never throws: if there is no answer,
// the owner checks the payment by hand. See https://links.et/docs/verify
export async function checkReceipt(
  receiptNo: string,
  expected: Expected,
): Promise<CheckedReceipt> {
  const notChecked = {
    receiptNo,
    problem: "not_checked",
    paidEtb: null,
  } as const;
  if (!env.LINKS_ET_API_KEY) return notChecked;

  try {
    const res = await fetch("https://links.et/api/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": env.LINKS_ET_API_KEY,
      },
      body: JSON.stringify({
        reference: receiptNo,
        expect: {
          receiverAccount: expected.receiverAccount,
          receiverName: expected.receiverName,
          amount: expected.amountEtb,
        },
      }),
      signal: AbortSignal.timeout(longestWaitMs),
    });
    const body: any = await res.json();
    // For a likely typing mistake, such as O for 0, it also checks the number
    // that was probably meant.
    const answer = body.typo?.verification?.ok ? body.typo.verification : body;

    if (answer.ok !== true || !answer.receipt?.receiptNo) {
      if (/no receipt under/i.test(String(body.error)) || body.typo) {
        return { ...notChecked, problem: "not_found" };
      }
      // Never log the receipt: with its number, anyone can open it.
      console.error("links.et gave no answer", res.status, body.error?.code);
      return notChecked;
    }

    const paidEtb = answer.amountCheck?.paid;
    return {
      receiptNo: String(answer.receipt.receiptNo).toUpperCase(),
      problem: findProblem(answer, expected.orderedAt),
      paidEtb: typeof paidEtb === "number" ? paidEtb : null,
    };
  } catch (error) {
    console.error("links.et could not be reached", (error as Error).name);
    return notChecked;
  }
}
