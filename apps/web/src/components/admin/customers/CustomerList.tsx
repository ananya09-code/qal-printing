import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronRight, SearchX, Users } from "lucide-react";
import { useState } from "react";
import { formatPhone } from "../../../lib/account";
import {
  type AdminCustomer,
  adminCustomersQuery,
} from "../../../lib/adminCustomers";
import { useFormatPrice } from "../../../lib/formatPrice";
import { AdminEmpty, ShowAllButton } from "../AdminEmpty";
import { countOrders } from "../sales/countOrders";
import { useT } from "../../../lib/language";

// The name, or any part of the phone number
function isFound({ name, phone }: AdminCustomer, searchText: string) {
  const text = searchText.trim().toLowerCase();
  const digits = text.replace(/[\s+-]/g, "").replace(/^0/, "");
  return (
    Boolean(name?.toLowerCase().includes(text)) ||
    (/^\d+$/.test(digits) && phone.includes(digits))
  );
}

export function CustomerList() {
  const t = useT();
  const { data: customers } = useSuspenseQuery(adminCustomersQuery);
  const [searchText, setSearchText] = useState("");
  const shown = searchText.trim()
    ? customers.filter((customer) => isFound(customer, searchText))
    : customers;

  if (customers.length === 0) {
    return (
      <AdminEmpty icon={Users} title={t("No customers yet")}>
        {t("Everyone who signs up or orders will show here.")}
      </AdminEmpty>
    );
  }
  return (
    <section className="max-w-200 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-extrabold">
          {t(customers.length === 1 ? "1 customer" : "{count} customers", {
            count: customers.length,
          })}
        </h2>
        <input
          type="search"
          aria-label={t("Search customers")}
          placeholder={t("Name or phone")}
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          className="min-h-12.5 w-full rounded-md border-[1.5px] border-field bg-ink px-3.5 py-2.5 sm:w-80"
        />
      </div>
      <p className="text-sm text-muted">
        {t("Who paid the most is first. Tap someone to see their orders.")}
      </p>
      {shown.length === 0 && (
        <AdminEmpty
          icon={SearchX}
          title={t('Nobody matches "{text}"', { text: searchText.trim() })}
          actions={<ShowAllButton onClick={() => setSearchText("")} />}
        />
      )}
      <ul className="border-t border-line">
        {shown.map((customer) => (
          <CustomerRow key={customer.phone} customer={customer} />
        ))}
      </ul>
    </section>
  );
}

function CustomerRow({ customer }: { customer: AdminCustomer }) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const { name, phone, hasAccount, orderCount, spentEtb } = customer;

  return (
    <li className="border-b border-line">
      <Link
        to="/admin/orders"
        search={{ find: formatPhone(phone) }}
        className="grid grid-cols-[minmax(0,1fr)_auto_20px] items-center gap-4 py-3.5 hover:bg-charcoal/60"
      >
        <span className="min-w-0 wrap-anywhere">
          <b className="block">{name ?? t("No name")}</b>
          <span className="block text-sm text-muted">
            {formatPhone(phone)}
            {!hasAccount && `${t(",")} ${t("no account")}`}
          </span>
        </span>
        <span className="text-right">
          <b className="block">{formatPrice(spentEtb)}</b>
          <span className="block text-sm text-muted">
            {countOrders(orderCount, t)}
          </span>
        </span>
        <ChevronRight aria-hidden="true" className="size-5" />
      </Link>
    </li>
  );
}
