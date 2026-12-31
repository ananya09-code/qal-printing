import { useMutation, useQuery } from "@tanstack/react-query";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { accountQuery, formatPhone } from "../../lib/account";
import { formatPrice } from "../../lib/formatPrice";
import type { CustomerDetails } from "../../lib/orders";
import { readDetails, rememberDetails } from "../../lib/savedDetails";
import { buttonStyles } from "../buttonStyles";
import { PhoneField } from "../PhoneField";
import { TextField } from "../TextField";
import { subCities } from "./subCities";

const noDetails: CustomerDetails = {
  customerName: "",
  phone: "",
  subCity: "",
  landmark: "",
  note: "",
};

type OrderFormProps = {
  // Why this can't be ordered yet, if there is a reason
  problem: string | null;
  totalEtb: number;
  // What the button says while the order is on its way
  sendingText: string;
  // Sends the order and returns its id
  send: (details: CustomerDetails) => Promise<string>;
  onSent: (orderId: string) => void;
  // More fields, shown after the customer's own
  children?: ReactNode;
};

export function OrderForm(props: OrderFormProps) {
  const { problem, totalEtb, sendingText, send, onSent, children } = props;
  const [details, setDetails] = useState(noDetails);
  const { data: account } = useQuery(accountQuery);
  const phone = account?.phone;

  // Fills in what a signed-in customer hasn't typed yet. The name and address
  // come from this browser, never from the API, because anyone can sign in with
  // someone else's number.
  useEffect(() => {
    if (!phone) return;
    const saved = readDetails();
    setDetails((typed) => ({
      ...typed,
      customerName: typed.customerName || saved.customerName,
      phone: typed.phone || formatPhone(phone),
      subCity: typed.subCity || saved.subCity,
      landmark: typed.landmark || saved.landmark,
    }));
  }, [phone]);

  const change = (changes: Partial<CustomerDetails>) =>
    setDetails({ ...details, ...changes });

  const sendMutation = useMutation({
    mutationFn: () => send(details),
    onSuccess: (orderId) => {
      if (account) rememberDetails(details);
      onSent(orderId);
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    sendMutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="text-2xl font-black font-stretch-expanded uppercase">
        Order it
      </h2>
      <TextField
        label="Your name"
        autoComplete="name"
        maxLength={100}
        required
        value={details.customerName}
        onChange={(event) => change({ customerName: event.target.value })}
      />
      {/* Checked here too, so nobody sends big pictures with a wrong number. */}
      <PhoneField
        label="Phone"
        value={details.phone}
        onChange={(event) => change({ phone: event.target.value })}
      />
      <label className="block space-y-1.5">
        <span className="block text-[15px] font-semibold">Sub-city</span>
        <select
          required
          value={details.subCity}
          onChange={(event) => change({ subCity: event.target.value })}
          className="min-h-12.5 w-full rounded-md border-[1.5px] border-field bg-ink px-3 py-2.5"
        >
          <option value="" disabled>
            Pick your sub-city
          </option>
          {subCities.map((subCity) => (
            <option key={subCity}>{subCity}</option>
          ))}
        </select>
      </label>
      <TextField
        label="Nearest landmark"
        placeholder="A church, school, hotel or café"
        maxLength={200}
        required
        value={details.landmark}
        onChange={(event) => change({ landmark: event.target.value })}
      />
      <TextField
        label="Note for the printer (optional)"
        maxLength={1000}
        value={details.note}
        onChange={(event) => change({ note: event.target.value })}
      />
      {children}

      <p className="flex justify-between border-t border-line pt-4 text-xl font-extrabold">
        <span>Total</span>
        <span>{formatPrice(totalEtb)}</span>
      </p>
      <p className="text-sm text-muted">
        You pay after you send the order. We call you to confirm it and the
        delivery price.
      </p>

      {problem && <p className="font-semibold">{problem}</p>}
      {sendMutation.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {sendMutation.error.message}
        </p>
      )}
      <button
        type="submit"
        disabled={problem !== null || sendMutation.isPending}
        className={`${buttonStyles.gold} min-h-13 w-full px-6 text-lg disabled:opacity-45`}
      >
        {sendMutation.isPending ? sendingText : "Send my order"}
      </button>
    </form>
  );
}
