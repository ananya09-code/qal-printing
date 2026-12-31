import { Link } from "@tanstack/react-router";
import type { AdminShirt } from "../../../../lib/adminShirts";
import { AdminHeading } from "../../AdminHeading";
import { DeleteShirtButton } from "../DeleteShirtButton";
import { ShirtForm } from "./ShirtForm";

// Without a shirt, this page adds a new one.
export function ShirtFormPage({ shirt }: { shirt?: AdminShirt }) {
  return (
    <>
      <div className="space-y-2.5">
        <Link
          to="/admin/shirts"
          className="inline-flex min-h-11 items-center text-sm font-bold underline decoration-2 underline-offset-4"
        >
          All shirts
        </Link>
        <AdminHeading>{shirt ? "Edit shirt" : "Add a shirt"}</AdminHeading>
      </div>
      <ShirtForm shirt={shirt} />
      {shirt && <DeleteShirtButton shirt={shirt} />}
    </>
  );
}
