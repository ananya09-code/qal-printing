import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { signIn } from "../../lib/account";
import { useT, useErrorText } from "../../lib/language";
import { phoneLink, useShop } from "../../lib/shop";
import { getTypedPhone, rememberTypedPhone } from "../../lib/typedPhone";
import { buttonStyles } from "../buttonStyles";
import { ErrorText } from "../ErrorText";
import { PasswordField } from "../PasswordField";
import { PhoneField } from "../PhoneField";
import { Spinner } from "../Spinner";
import { useSignedIn } from "./useSignedIn";

export function SignInForm({ onDone }: { onDone?: () => void }) {
  const errorText = useErrorText();
  const [phone, setPhone] = useState(getTypedPhone);
  const [password, setPassword] = useState("");
  const setSignedIn = useSignedIn();
  const shopPhone = useShop()?.phone;
  const t = useT();

  const signInMutation = useMutation({
    mutationFn: () => signIn({ phone, password }),
    onSuccess: (account) => {
      rememberTypedPhone("");
      setSignedIn(account);
      onDone?.();
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    signInMutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PhoneField
        label={t("Phone number")}
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
      />
      <PasswordField
        label={t("Password")}
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {signInMutation.isError && (
        <ErrorText>{errorText(signInMutation.error)}</ErrorText>
      )}
      <button
        type="submit"
        disabled={signInMutation.isPending}
        className={`${buttonStyles.gold} min-h-12.5 w-full`}
      >
        {signInMutation.isPending && <Spinner />}
        {t(signInMutation.isPending ? "Signing in…" : "Sign in")}
      </button>
      <p>
        <b>{t("Forgot your password?")}</b>{" "}
        {t("Call us, and we give you a new one.")}{" "}
        {shopPhone && (
          <a
            href={phoneLink(shopPhone)}
            className="font-bold whitespace-nowrap underline hover:text-gold"
          >
            {shopPhone}
          </a>
        )}
      </p>
    </form>
  );
}
