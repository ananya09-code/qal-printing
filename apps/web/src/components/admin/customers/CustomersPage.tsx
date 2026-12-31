import { useSuspenseQuery } from "@tanstack/react-query";
import { ageGroups } from "../../../lib/account";
import { customerAgesQuery } from "../../../lib/adminCustomers";
import { AdminHeading } from "../AdminHeading";
import { ResetPasswordForm } from "./ResetPasswordForm";

export function CustomersPage() {
  const { data } = useSuspenseQuery(customerAgesQuery);
  const { accounts, groups } = data;
  const answered = groups.reduce((sum, group) => sum + group.total, 0);

  return (
    <>
      <AdminHeading>Customers</AdminHeading>
      <section className="max-w-160 space-y-4">
        <h2 className="text-xl font-extrabold">Age groups</h2>
        <p className="text-muted">
          We ask each customer once, when they sign up. They can say they'd
          rather not tell. {answered} of {accounts}{" "}
          {accounts === 1 ? "account" : "accounts"} told us.
        </p>
        <dl className="space-y-3">
          {groups.map(({ ageGroup, total }) => (
            <div
              key={ageGroup}
              className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-4"
            >
              <dt className="font-semibold">{ageGroups[ageGroup]}</dt>
              <dd className="flex items-center gap-3">
                <div
                  className="h-5 rounded-r bg-gold"
                  style={{ width: `${answered && (total / answered) * 85}%` }}
                />
                <b>{total}</b>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <ResetPasswordForm />
    </>
  );
}
