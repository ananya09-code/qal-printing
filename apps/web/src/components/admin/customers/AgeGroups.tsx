import { useSuspenseQuery } from "@tanstack/react-query";
import { ageGroups } from "../../../lib/account";
import { customerAgesQuery } from "../../../lib/adminCustomers";

export function AgeGroups() {
  const { data } = useSuspenseQuery(customerAgesQuery);
  const { accounts, groups } = data;
  const answered = groups.reduce((sum, group) => sum + group.total, 0);

  return (
    <section className="max-w-160 space-y-4 border-t border-line pt-6.5">
      <h2 className="text-xl font-extrabold">Age groups</h2>
      <p className="text-muted">
        Customers can tell us their age when they sign up. {answered} of{" "}
        {accounts} {accounts === 1 ? "account" : "accounts"} did.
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
                className="h-5 rounded-r bg-(--border-color-gold)"
                style={{ width: `${answered && (total / answered) * 85}%` }}
              />
              <b>{total}</b>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
