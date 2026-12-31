import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { accountOrdersQuery, accountQuery, signOut } from "../../lib/account";

type SignOutButtonProps = { className: string; onSignedOut: () => void };

export function SignOutButton(props: SignOutButtonProps) {
  const { className, onSignedOut } = props;
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const signOutMutation = useMutation({
    mutationFn: signOut,
    onSuccess: async () => {
      queryClient.setQueryData(accountQuery.queryKey, null);
      onSignedOut();
      await navigate({ to: "/" });
      queryClient.removeQueries(accountOrdersQuery);
    },
  });

  return (
    <button
      type="button"
      onClick={() => signOutMutation.mutate()}
      disabled={signOutMutation.isPending}
      className={className}
    >
      {signOutMutation.isError ? "Try signing out again" : "Sign out"}
    </button>
  );
}
