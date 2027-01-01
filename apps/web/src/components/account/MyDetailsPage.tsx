import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { accountQuery } from "../../lib/account";
import { useT } from "../../lib/language";
import { PhoneHelp } from "./PhoneHelp";
import { AccountHeading } from "./AccountHeading";
import { ChangePassword } from "./ChangePassword";
import { DetailsCard } from "./DetailsCard";

export function MyDetailsPage() {
  const { data: account } = useSuspenseQuery(accountQuery);
  const t = useT();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <main className="page-width pt-7 pb-16 lg:pt-10">
      <div className="max-w-120 space-y-6">
        <AccountHeading>{t("My details")}</AccountHeading>
        <p className="text-muted">
          {t("We use these for your next orders.")}
        </p>
        {account && (
          <DetailsCard
            account={account}
            isEditing={isEditing}
            onEditingChange={setIsEditing}
          />
        )}
        <PhoneHelp />
        <ChangePassword />
      </div>
    </main>
  );
}
