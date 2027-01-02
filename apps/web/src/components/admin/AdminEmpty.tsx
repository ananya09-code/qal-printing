import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { buttonStyles } from "../buttonStyles";
import { EmptyState } from "../EmptyState";
import { useT } from "../../lib/language";

type AdminEmptyProps = {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
};

// A list in the owner's pages with nothing in it yet
export const AdminEmpty = ({ icon: Icon, ...rest }: AdminEmptyProps) => (
  <EmptyState
    {...rest}
    picture={
      <span className="flex size-18 items-center justify-center rounded-full bg-charcoal text-gold">
        <Icon aria-hidden="true" size={32} strokeWidth={1.75} />
      </span>
    }
  />
);

// A button for when a search finds nothing
export const ShowAllButton = ({ onClick }: { onClick: () => void }) => {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${buttonStyles.outline} min-h-11 px-4 text-[15px]`}
    >
      {t("Show all")}
    </button>
  );
};
