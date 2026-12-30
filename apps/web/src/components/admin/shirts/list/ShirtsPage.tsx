import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { adminShirtsQuery } from "../../../../lib/adminShirts";
import { buttonStyles } from "../../../buttonStyles";
import { AdminHeading } from "../../AdminHeading";
import { ShirtRow } from "./ShirtRow";

export function ShirtsPage() {
  const { data: shirts } = useSuspenseQuery(adminShirtsQuery);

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

      {shirts.length === 0 && (
        <p className="text-muted">No shirts yet. Add your first one.</p>
      )}
      <ul>
        {shirts.map((shirt) => (
          <ShirtRow key={shirt.id} shirt={shirt} />
        ))}
      </ul>
    </>
  );
}
