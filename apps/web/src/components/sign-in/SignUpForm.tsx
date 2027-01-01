import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import {
  type AgeGroup,
  ageGroups,
  type Details,
  signUp,
} from "../../lib/account";
import { noPlace } from "../../lib/places";
import { DetailsFields } from "../account/DetailsFields";
import { buttonStyles } from "../buttonStyles";
import { PasswordField } from "../PasswordField";
import { PhoneField } from "../PhoneField";
import { SelectField } from "../SelectField";
import { useSignedIn } from "./useSignedIn";

const notSaid = "not-said";
const ageOptions = [
  ...Object.entries(ageGroups),
  [notSaid, "I'd rather not say"] as const,
];

type SignUpFormProps = { buttonText: string; onDone?: () => void };

export function SignUpForm({ buttonText, onDone }: SignUpFormProps) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [details, setDetails] = useState<Details>({
    name: "",
    subCity: "",
    ...noPlace,
  });
  const [age, setAge] = useState("");
  const setSignedIn = useSignedIn();

  const signUpMutation = useMutation({
    mutationFn: () =>
      signUp({
        phone,
        password,
        ...details,
        ageGroup: age === notSaid ? null : (age as AgeGroup),
      }),
    onSuccess: (account) => {
      setSignedIn(account);
      onDone?.();
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    signUpMutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PhoneField
        label="Phone number"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
      />
      <DetailsFields
        details={details}
        onChange={(changes) => setDetails({ ...details, ...changes })}
      />
      <SelectField
        label="Your age"
        placeholder="Pick your age group"
        options={ageOptions}
        value={age}
        onChange={setAge}
      />
      <PasswordField
        label="Choose a password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        minLength={8}
        maxLength={100}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {signUpMutation.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {signUpMutation.error.message}
        </p>
      )}
      <button
        type="submit"
        disabled={signUpMutation.isPending}
        className={`${buttonStyles.gold} min-h-12.5 w-full`}
      >
        {signUpMutation.isPending ? "Signing up…" : buttonText}
      </button>
      <p className="text-sm text-muted">
        We use your phone and place to deliver your orders, and your age only to
        know who our shirts are for.
      </p>
    </form>
  );
}
