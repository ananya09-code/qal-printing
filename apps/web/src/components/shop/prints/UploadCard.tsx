import { Link } from "@tanstack/react-router";
import { Image } from "lucide-react";
import { useT } from "../../../lib/language";

export function UploadCard() {
  const t = useT();
  return (
    <Link
      to="/create"
      className="flex flex-col items-center justify-center gap-2.5 rounded-md border-2 border-dashed border-gold p-3.5 text-center text-lg leading-[1.05] font-black font-stretch-expanded uppercase lg:col-span-3 lg:flex-row lg:gap-6.5 lg:text-left lg:text-[min(3cqw,38px)]"
    >
      <Image size={44} className="shrink-0" />
      <span>
        {t("Got your own art?")}
        <br />
        {t("Upload it")}
      </span>
    </Link>
  );
}
