import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import {
  type Account,
  accountQuery,
  formatPhone,
  saveDetails,
} from "../../lib/account";
import { formatPlace } from "../../lib/places";
import { buttonStyles } from "../buttonStyles";
import { DetailsFields } from "./DetailsFields";

type DetailsCardProps = {
  account: Account;
  isEditing: boolean;
  onEditingChange: (isEditing: boolean) => void;
};

// The saved name, phone and address, with a button to change them
export function DetailsCard(props: DetailsCardProps) {
  const { account, isEditing, onEditingChange } = props;

  if (isEditing) {
    return (
      <DetailsForm account={account} onClose={() => onEditingChange(false)} />
    );
  }
  return (
    <div className="flex items-start justify-between gap-4 rounded-md bg-charcoal p-4">
      <p className="min-w-0 wrap-anywhere">
        <b className="block">{account.name}</b>
        {formatPhone(account.phone)}
        <br />
        {formatPlace(account)}
        {account.latitude !== null && ", your place on the map"}
      </p>
      <button
        type="button"
        onClick={() => onEditingChange(true)}
        className="-my-2 min-h-11 font-semibold underline hover:text-gold"
      >
        {account.latitude === null ? "Add a pin" : "Change"}
      </button>
    </div>
  );
}

type DetailsFormProps = { account: Account; onClose: () => void };

function DetailsForm({ account, onClose }: DetailsFormProps) {
  const { phone, ...saved } = account;
  const [details, setDetails] = useState(saved);
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: () => saveDetails(details),
    onSuccess: (updated) => {
      queryClient.setQueryData(accountQuery.queryKey, updated);
      onClose();
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    saveMutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DetailsFields
        details={details}
        onChange={(changes) => setDetails({ ...details, ...changes })}
      />
      <p className="text-sm text-muted">
        Your phone number, {formatPhone(phone)}, stays the same.
      </p>
      {saveMutation.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {saveMutation.error.message}
        </p>
      )}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saveMutation.isPending}
          className={`${buttonStyles.gold} min-h-12 px-6`}
        >
          {saveMutation.isPending ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className={`${buttonStyles.outline} min-h-12 px-6`}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
