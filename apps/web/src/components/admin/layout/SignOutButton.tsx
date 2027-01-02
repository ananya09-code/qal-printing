import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { signOut } from "../../../lib/admin";
import { useT } from "../../../lib/language";

export function SignOutButton() {
  const t = useT();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const signOutMutation = useMutation({
    mutationFn: signOut,
    onSuccess: async () => {
      await navigate({ to: "/admin-sign-in" });
      queryClient.removeQueries({ queryKey: ["admin"] });
    },
  });

  return (
    <button
      type="button"
      onClick={() => signOutMutation.mutate()}
      disabled={signOutMutation.isPending}
      className="min-h-11 text-sm font-bold underline decoration-2 underline-offset-4"
    >
      {signOutMutation.isError ? t("Try signing out again") : t("Sign out")}
    </button>
  );
}
