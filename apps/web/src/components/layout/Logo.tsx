import logoPhoto from "../../assets/qal.png";
import { useT } from "../../lib/language";

export function Logo({ height = "h-7" }: { height?: string }) {
  const t = useT();
  // The picture is white, so white mode turns it black.
  return (
    <img
      className={`w-auto light:brightness-0 ${height}`}
      src={logoPhoto}
      alt={t("QAL")}
    />
  );
}
