import { AdminHeading } from "../AdminHeading";
import { AgeGroups } from "./AgeGroups";
import { CustomerList } from "./CustomerList";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { useT } from "../../../lib/language";

export function CustomersPage() {
  const t = useT();
  return (
    <>
      <AdminHeading>{t("Customers")}</AdminHeading>
      <ResetPasswordForm />
      <CustomerList />
      <AgeGroups />
    </>
  );
}
