import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  type AdminShirt,
  adminShirtsQuery,
  deleteShirt,
} from "../../../lib/adminShirts";
import { buttonStyles } from "../../buttonStyles";
import { ErrorText } from "../../ErrorText";
import { Spinner } from "../../Spinner";
import { useAsk } from "../../useAsk";

export function DeleteShirtButton({ shirt }: { shirt: AdminShirt }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { ask, askDialog } = useAsk();

  const deleteMutation = useMutation({
    mutationFn: () => deleteShirt(shirt.slug),
    onSuccess: async () => {
      await navigate({ to: "/admin/shirts" });
      await queryClient.invalidateQueries(adminShirtsQuery);
    },
  });

  async function askFirst() {
    const isSure = await ask({
      title: `Delete ${shirt.name}?`,
      text: "Its photos go too, and you can't undo this. To take it out of the shop for a while, use Hide instead.",
      yes: "Delete it",
      no: "Keep it",
      isDanger: true,
    });
    if (isSure) deleteMutation.mutate();
  }

  return (
    <>
      <button
        type="button"
        onClick={askFirst}
        disabled={deleteMutation.isPending}
        aria-label={`Delete ${shirt.name}`}
        className={`${buttonStyles.danger} min-h-11 px-4 text-[15px]`}
      >
        {deleteMutation.isPending && <Spinner />}
        {deleteMutation.isPending ? "Deleting…" : "Delete this shirt"}
      </button>
      {deleteMutation.isError && (
        <ErrorText>{deleteMutation.error.message}</ErrorText>
      )}
      {askDialog}
    </>
  );
}
