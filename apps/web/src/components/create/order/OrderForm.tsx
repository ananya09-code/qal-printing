import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { formatPrice } from "../../../lib/formatPrice";
import {
  type CustomerDetails,
  type ShirtToOrder,
  sendOrder,
} from "../../../lib/orders";
import { buttonStyles } from "../../buttonStyles";
import { TextField } from "../../TextField";
import { QuantityField } from "./QuantityField";
import { subCities } from "./subCities";

// The API decides what is charged, in routes/orders/index.ts. Keep them equal.
const shirtPriceEtb = 1200;

const noDetails: CustomerDetails = {
  customerName: "",
  phone: "",
  subCity: "",
  landmark: "",
  note: "",
};

type OrderFormProps = {
  // Why this shirt can't be ordered yet, if there is a reason
  problem: string | null;
  finishShirt: () => Promise<Omit<ShirtToOrder, "quantity">>;
  onSent: (orderNumber: number) => void;
};

export function OrderForm({ problem, finishShirt, onSent }: OrderFormProps) {
  const [details, setDetails] = useState(noDetails);
  const [quantity, setQuantity] = useState(1);

  const change = (changes: Partial<CustomerDetails>) =>
    setDetails({ ...details, ...changes });

  const sendMutation = useMutation({
    mutationFn: async () =>
      sendOrder(details, { ...(await finishShirt()), quantity }),
    onSuccess: onSent,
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
      <TextField
        label="Phone"
        type="tel"
        autoComplete="tel"
        placeholder="09 or 07, then 8 digits"
        // Checked here too, so nobody sends big pictures with a wrong number.
        pattern="(\+?251|0)?[ \-]*[79]([ \-]*[0-9]){8}"
        title="Use an Ethiopian mobile number: 09 or 07, then 8 digits."
        required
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
      <QuantityField quantity={quantity} onChange={setQuantity} />

      <p className="flex justify-between border-t border-line pt-4 text-xl font-extrabold">
        <span>Total</span>
        <span>{formatPrice(quantity * shirtPriceEtb)}</span>
      </p>
      <p className="text-sm text-muted">
        You don't pay now. We call you to confirm the order and the delivery
        price.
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
        {sendMutation.isPending ? "Sending your pictures…" : "Send my order"}
      </button>
    </form>
  );
}
