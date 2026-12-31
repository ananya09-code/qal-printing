import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { accountOrdersQuery, accountQuery, signOut } from "../../lib/account";
import { forgetDetails } from "../../lib/savedDetails";

export function SignOutButton() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const signOutMutation = useMutation({
    mutationFn: signOut,
    onSuccess: async () => {
      forgetDetails();
      queryClient.setQueryData(accountQuery.queryKey, null);
      await navigate({ to: "/sign-in" });
      queryClient.removeQueries(accountOrdersQuery);
    },
  });

  return (
    <button
      type="button"
      onClick={() => signOutMutation.mutate()}
      disabled={signOutMutation.isPending}
      className="min-h-11 font-semibold underline hover:text-gold"
    >
      {signOutMutation.isError ? "Try signing out again" : "Sign out"}
    </button>
  );
}
