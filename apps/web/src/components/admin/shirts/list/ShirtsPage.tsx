import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { SearchX, Shirt } from "lucide-react";
import { useState } from "react";
import { adminShirtsQuery, saveShirtOrder } from "../../../../lib/adminShirts";
import { buttonStyles } from "../../../buttonStyles";
import { ErrorText } from "../../../ErrorText";
import { AdminEmpty, ShowAllButton } from "../../AdminEmpty";
import { AdminHeading } from "../../AdminHeading";
import { MoveButtons } from "./MoveButtons";
import { ShirtRow } from "./ShirtRow";
import { useT, useErrorText } from "../../../../lib/language";
import { useShirtCategory, useShirtName } from "../../../../lib/shirtText";

// The same order as the shop
export function ShirtsPage() {
  const shirtName = useShirtName();
  const errorText = useErrorText();
  const t = useT();
  const { data: shirts } = useSuspenseQuery(adminShirtsQuery);
  const [searchText, setSearchText] = useState("");
  const shirtCategory = useShirtCategory();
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
      `${shirt.name} ${shirtName(shirt)} ${shirt.category} ${shirtCategory(shirt)}`
        .toLowerCase()
        .includes(text),
    );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <AdminHeading>{t("Shirts")}</AdminHeading>
        <Link
          to="/admin/shirts/new"
          className={`${buttonStyles.gold} min-h-11 px-4 text-[15px]`}
        >
          {t("Add a shirt")}
        </Link>
      </div>

      {shirts.length === 0 ? (
        <AdminEmpty
          icon={Shirt}
          title={t("No shirts yet")}
          actions={
            <Link
              to="/admin/shirts/new"
              className={`${buttonStyles.gold} min-h-12 px-5`}
            >
              {t("Add your first shirt")}
            </Link>
          }
        >
          {t("Customers can only make their own shirts until you add one.")}
        </AdminEmpty>
      ) : (
        <div className="space-y-3">
          <input
            type="search"
            aria-label={t("Search shirts")}
            placeholder={t("Search by name or category")}
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className="min-h-12.5 w-full rounded-md border-[1.5px] border-field bg-ink px-3.5 py-2.5 sm:w-80"
          />
          <p className="text-[15px] text-muted">
            {t(
              "Tap a size when it has run out. The shirts are in the same order as in the shop.",
            )}
          </p>
        </div>
      )}
      {move.isError && <ErrorText>{errorText(move.error)}</ErrorText>}
      {shirts.length > 0 && rows.length === 0 && (
        <AdminEmpty
          icon={SearchX}
          title={t('No shirt matches "{text}"', { text: searchText.trim() })}
          actions={<ShowAllButton onClick={() => setSearchText("")} />}
        />
      )}

      <ul>
        {rows.map(({ shirt, index }) => (
          <ShirtRow
            key={shirt.id}
            shirt={shirt}
            moveButtons={
              <MoveButtons
                name={shirtName(shirt)}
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
