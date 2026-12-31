import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  type AdminShirt,
  adminShirtsQuery,
  deleteShirt,
} from "../../../lib/adminShirts";
import { buttonStyles } from "../../buttonStyles";

export function DeleteShirtButton({ shirt }: { shirt: AdminShirt }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const deleteMutation = useMutation({
    mutationFn: () => deleteShirt(shirt.slug),
    onSuccess: async () => {
      await navigate({ to: "/admin/shirts" });
      await queryClient.invalidateQueries(adminShirtsQuery);
    },
  });

  function askFirst() {
    const isSure = window.confirm(
      `Delete "${shirt.name}" and its photo? You can't undo this. To take it out of the shop for a while, use Hide instead.`,
    );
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
        {deleteMutation.isPending ? "Deleting…" : "Delete"}
      </button>
      {deleteMutation.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {deleteMutation.error.message}
        </p>
      )}
    </>
  );
}
