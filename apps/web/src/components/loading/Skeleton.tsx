import type { ReactNode } from "react";

// A gray shape where something will be. Give it the same size.
export const Skeleton = ({ className }: { className: string }) => (
  <div
    aria-hidden="true"
    className={`animate-shimmer rounded-md ${className}`}
  />
);

type LoadingPageProps = {
  // For people who can't see the shapes
  text: string;
  className?: string;
  children: ReactNode;
};

// A page of gray shapes, in the places where everything will be
export const LoadingPage = (props: LoadingPageProps) => (
  <main
    className={props.className ?? "page-width space-y-7 pt-7 pb-16 lg:pt-10"}
  >
    <p role="status" className="sr-only">
      {props.text}
    </p>
    {props.children}
  </main>
);
