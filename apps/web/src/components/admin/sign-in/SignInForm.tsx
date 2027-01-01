import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { adminQuery, signIn } from "../../../lib/admin";
import { buttonStyles } from "../../buttonStyles";
import { ErrorText } from "../../ErrorText";
import { PasswordField } from "../../PasswordField";
import { Spinner } from "../../Spinner";
import { TextField } from "../../TextField";

const route = getRouteApi("/admin-sign-in");

export function SignInForm() {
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
        label="Email"
        type="email"
        autoComplete="username"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {signInMutation.isError && (
        <ErrorText>{signInMutation.error.message}</ErrorText>
      )}
      <button
        type="submit"
        disabled={signInMutation.isPending}
        className={`${buttonStyles.gold} min-h-12.5 w-full`}
      >
        {signInMutation.isPending && <Spinner />}
        {signInMutation.isPending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-[15px] text-muted">
        <b className="text-paper">Forgot your password?</b> Ask the person who
        built this site. They can make a new one in a minute.
      </p>
    </form>
  );
}
