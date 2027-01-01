import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { adminShirtsQuery, saveShirtOrder } from "../../../../lib/adminShirts";
import { buttonStyles } from "../../../buttonStyles";
import { AdminHeading } from "../../AdminHeading";
import { MoveButtons } from "./MoveButtons";
import { ShirtRow } from "./ShirtRow";

// The same order as the shop
export function ShirtsPage() {
  const { data: shirts } = useSuspenseQuery(adminShirtsQuery);
  const [searchText, setSearchText] = useState("");
  const queryClient = useQueryClient();
  const text = searchText.trim().toLowerCase();

  const move = useMutation({
    mutationFn: ({ from, to }: { from: number; to: number }) => {
      const ids = shirts.map((shirt) => shirt.id);
      const moved = ids.splice(from, 1);
      return saveShirtOrder(ids.toSpliced(to, 0, ...moved));
    },
    onSuccess: () => queryClient.invalidateQueries(adminShirtsQuery),
  });

  const rows = shirts
    .map((shirt, index) => ({ shirt, index }))
    .filter(({ shirt }) =>
      `${shirt.name} ${shirt.category}`.toLowerCase().includes(text),
    );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <AdminHeading>Shirts</AdminHeading>
        <Link
          to="/admin/shirts/new"
          className={`${buttonStyles.gold} min-h-11 px-4 text-[15px]`}
        >
          Add a shirt
        </Link>
      </div>

      {shirts.length === 0 ? (
        <p className="text-muted">No shirts yet. Add your first one.</p>
      ) : (
        <div className="space-y-3">
          <input
            type="search"
            aria-label="Search shirts"
            placeholder="Search by name or category"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className="min-h-12.5 w-full rounded-md border-[1.5px] border-field bg-ink px-3.5 py-2.5 sm:w-80"
          />
          <p className="text-[15px] text-muted">
            Tap a size when it has run out. The shirts are in the same order as
            in the shop.
          </p>
        </div>
      )}
      {move.isError && (
        <p role="alert" className="font-semibold text-error">
          {move.error.message}
        </p>
      )}
      {shirts.length > 0 && rows.length === 0 && <p>No shirt matches.</p>}

      <ul>
        {rows.map(({ shirt, index }) => (
          <ShirtRow
            key={shirt.id}
            shirt={shirt}
            moveButtons={
              <MoveButtons
                name={shirt.name}
                index={index}
                count={shirts.length}
                isBusy={move.isPending}
                onMove={(to) => move.mutate({ from: index, to })}
              />
            }
          />
        ))}
      </ul>
    </>
  );
}
