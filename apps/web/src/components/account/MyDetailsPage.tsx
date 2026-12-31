import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { accountQuery } from "../../lib/account";
import { AccountHeading } from "./AccountHeading";
import { DetailsCard } from "./DetailsCard";

export function MyDetailsPage() {
  const { data: account } = useSuspenseQuery(accountQuery);
  const [isEditing, setIsEditing] = useState(false);

  return (
    <main className="page-width pt-7 pb-16 lg:pt-10">
      <div className="max-w-120 space-y-6">
        <AccountHeading>My details</AccountHeading>
        <p className="text-muted">We use these for your next orders.</p>
        {account && (
          <DetailsCard
            account={account}
            isEditing={isEditing}
            onEditingChange={setIsEditing}
          />
        )}
      </div>
    </main>
  );
}
