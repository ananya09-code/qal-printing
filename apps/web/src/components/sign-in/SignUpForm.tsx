import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import {
  type AgeGroup,
  ageGroups,
  type Details,
  formatTypedPhone,
  HasAccountError,
  signUp,
} from "../../lib/account";
import { useT, useErrorText } from "../../lib/language";
import { noPlace } from "../../lib/places";
import { rememberTypedPhone } from "../../lib/typedPhone";
import { DetailsFields } from "../account/DetailsFields";
import { buttonStyles } from "../buttonStyles";
import { ErrorText } from "../ErrorText";
import { PasswordField } from "../PasswordField";
import { PhoneField } from "../PhoneField";
import { TermsNote } from "../privacy/TermsNote";
import { SelectField } from "../SelectField";
import { Spinner } from "../Spinner";
import { useAsk } from "../useAsk";
import { useSignedIn } from "./useSignedIn";

type SignUpFormProps = {
  buttonText: string;
  onDone?: () => void;
  // In the cart, the sign-in form opens on the same page.
  onHasAccount?: () => void;
};

export function SignUpForm(props: SignUpFormProps) {
  const errorText = useErrorText();
  const { buttonText, onDone, onHasAccount } = props;
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [details, setDetails] = useState<Details>({
    name: "",
    subCity: "",
    ...noPlace,
  });
  const [age, setAge] = useState("");
  const setSignedIn = useSignedIn();
  const { ask, askDialog } = useAsk();
  const t = useT();

  const signUpMutation = useMutation({
    mutationFn: () =>
      signUp({
        phone,
        password,
        ...details,
        ageGroup: (age as AgeGroup) || null,
      }),
    onSuccess: (account) => {
      setSignedIn(account);
      onDone?.();
    },
  });

  // One wrong digit and we can never call them, so they look at it once more.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const isRight = await ask({
      title: t("Is this your number?"),
      text: (
        <>
          <p className="text-3xl font-black tabular-nums">
            {formatTypedPhone(phone)}
          </p>
          <p>{t("We call this number before we print your order.")}</p>
        </>
      ),
      yes: t("Yes, it is right"),
      no: t("Change it"),
    });
    if (isRight) signUpMutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PhoneField
        label={t("Phone number")}
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
      />
      <DetailsFields
        details={details}
        onChange={(changes) => setDetails({ ...details, ...changes })}
      />
      <SelectField
        label={t("Your age (optional)")}
        placeholder={t("I'd rather not say")}
        options={Object.entries(ageGroups).map(
          ([group, name]) => [group, t(name)] as const,
        )}
        isOptional
        value={age}
        onChange={setAge}
      />
      <PasswordField
        label={t("Choose a password")}
        autoComplete="new-password"
        placeholder={t("At least 8 characters")}
        minLength={8}
        maxLength={100}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {signUpMutation.isError && (
        <ErrorText>
          {errorText(signUpMutation.error)}{" "}
          {signUpMutation.error instanceof HasAccountError && (
            <Link
              to="/sign-in"
              onClick={(event) => {
                rememberTypedPhone(phone);
                if (!onHasAccount) return;
                event.preventDefault();
                onHasAccount();
              }}
              className="inline-flex min-h-11 items-center font-bold text-paper underline hover:text-gold"
            >
              {t("Sign in")}
            </Link>
          )}
        </ErrorText>
      )}
      <button
        type="submit"
        disabled={signUpMutation.isPending}
        className={`${buttonStyles.gold} min-h-12.5 w-full`}
      >
        {signUpMutation.isPending && <Spinner />}
        {signUpMutation.isPending ? t("Signing up…") : buttonText}
      </button>
      <p className="text-sm text-muted">
        {t(
          "We use your phone and place to deliver your orders, and your age only to know who our shirts are for.",
        )}
      </p>
      <TermsNote text="When you sign up, you agree to our terms." />
      {askDialog}
    </form>
  );
}
