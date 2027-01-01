import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { accountOrdersQuery, accountQuery, signOut } from "../../lib/account";
import { useT } from "../../lib/language";
import { forgetPayLinks } from "../../lib/payLinks";
import { deleteOrderPreviews } from "../../lib/savedDesigns";

type SignOutButtonProps = { className: string; onSignedOut: () => void };

export function SignOutButton(props: SignOutButtonProps) {
  const { className, onSignedOut } = props;
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const t = useT();

  const signOutMutation = useMutation({
    mutationFn: signOut,
    onSuccess: async () => {
      // Someone else may use this browser next.
      forgetPayLinks();
      deleteOrderPreviews().catch(console.error);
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
      {t(signOutMutation.isError ? "Try signing out again" : "Sign out")}
    </button>
  );
}
