import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  type AdminShirt,
  adminShirtsQuery,
  updateShirt,
} from "../../../../lib/adminShirts";
import { buttonStyles } from "../../../buttonStyles";

const buttonStyle = `${buttonStyles.outline} min-h-11 px-4 text-[15px]`;

export function ShirtSwitches({ shirt }: { shirt: AdminShirt }) {
  const queryClient = useQueryClient();

  const changeShirt = useMutation({
    mutationFn: (change: { isInStock?: boolean; isVisible?: boolean }) =>
      updateShirt(shirt.slug, { ...shirt, ...change }),
    onSuccess: () => queryClient.invalidateQueries(adminShirtsQuery),
  });

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={changeShirt.isPending}
        onClick={() => changeShirt.mutate({ isInStock: !shirt.isInStock })}
        className={buttonStyle}
      >
        {shirt.isInStock ? "Mark out of stock" : "Mark in stock"}
      </button>
      <button
        type="button"
        disabled={changeShirt.isPending}
        onClick={() => changeShirt.mutate({ isVisible: !shirt.isVisible })}
        className={buttonStyle}
      >
        {shirt.isVisible ? "Hide" : "Show"}
      </button>
      {changeShirt.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {changeShirt.error.message}
        </p>
      )}
    </div>
  );
}
