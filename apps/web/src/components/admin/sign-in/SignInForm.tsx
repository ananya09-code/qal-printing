import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { adminQuery, signIn } from "../../../lib/admin";
import { buttonStyles } from "../../buttonStyles";
import { ErrorText } from "../../ErrorText";
import { PasswordField } from "../../PasswordField";
import { Spinner } from "../../Spinner";
import { TextField } from "../../TextField";
import { useT, useErrorText } from "../../../lib/language";

const route = getRouteApi("/admin-sign-in");

export function SignInForm() {
  const errorText = useErrorText();
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const queryClient = useQueryClient();
  const router = useRouter();
  const { back } = route.useSearch();

  const signInMutation = useMutation({
    mutationFn: signIn,
    onSuccess: (admin) => {
      queryClient.setQueryData(adminQuery.queryKey, admin);
      router.history.push(back ?? "/admin");
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    signInMutation.mutate({ email, password });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <TextField
        label={t("Email")}
        type="email"
        autoComplete="username"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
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
        {signInMutation.isPending ? t("Signing in…") : t("Sign in")}
      </button>
      <p className="text-[15px] text-muted">
        <b className="text-paper">{t("Forgot your password?")}</b>{" "}
        {t(
          "Ask the person who built this site. They can make a new one in a minute.",
        )}
      </p>
    </form>
  );
}
