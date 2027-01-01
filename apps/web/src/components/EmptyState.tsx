import type { ReactNode } from "react";

type EmptyStateProps = {
  // Such as an icon
  picture: ReactNode;
  title: string;
  children?: ReactNode;
  // What they can do now
  actions?: ReactNode;
};

// Takes the place of a list that has nothing in it, and shows a way on
export function EmptyState(props: EmptyStateProps) {
  const { picture, title, children, actions } = props;

  return (
    <div className="flex animate-rise-in flex-col items-center gap-4 rounded-md border-2 border-dashed border-line px-5 py-10 text-center md:py-14">
      {picture}
      <p className="text-xl font-extrabold text-balance">{title}</p>
      {children && (
        <p className="max-w-100 text-balance text-muted">{children}</p>
      )}
      {actions && (
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          {actions}
        </div>
      )}
    </div>
  );
}
