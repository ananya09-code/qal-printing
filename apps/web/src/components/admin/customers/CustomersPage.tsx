import { AdminHeading } from "../AdminHeading";
import { AgeGroups } from "./AgeGroups";
import { CustomerList } from "./CustomerList";
import { ResetPasswordForm } from "./ResetPasswordForm";

export function CustomersPage() {
  return (
    <>
      <AdminHeading>Customers</AdminHeading>
      <ResetPasswordForm />
      <CustomerList />
      <AgeGroups />
    </>
  );
}
