import { useSuspenseQuery } from "@tanstack/react-query";
import { adminShopQuery } from "../../../lib/adminShop";
import { AdminHeading } from "../AdminHeading";
import { SettingsForm } from "./SettingsForm";
import { TelegramTest } from "./TelegramTest";
import { useT } from "../../../lib/language";

export function SettingsPage() {
  const t = useT();
  const { data: shop } = useSuspenseQuery(adminShopQuery);

  return (
    <>
      <AdminHeading>{t("Settings")}</AdminHeading>
      <p className="max-w-160 text-muted">
        {t(
          "Customers see all of this on the site. What you leave empty is not shown, so you can fill it in little by little.",
        )}
      </p>
      <SettingsForm shop={shop} />
      <TelegramTest />
    </>
  );
}
