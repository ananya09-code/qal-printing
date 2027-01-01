import { type ComponentProps, type ReactNode, useState } from "react";
import blankBlackShirt from "../assets/shirts/blank-black.webp";

type PhotoProps = ComponentProps<"img"> & {
  // What takes its place if it can't load. A blank shirt if this is left out.
  fallback?: ReactNode;
};

// A photo from the internet. It fades in when it is ready, and never leaves a
// broken picture behind.
export const Photo = (props: PhotoProps) => (
  // Another address is another photo, so it starts again.
  <LoadingPhoto key={props.src} {...props} />
);

function LoadingPhoto({ fallback, className = "", ...photo }: PhotoProps) {
  const [state, setState] = useState<"loading" | "here" | "new" | "failed">(
    "loading",
  );
  if (state === "failed") {
    return (
      fallback ?? <img {...photo} src={blankBlackShirt} className={className} />
    );
  }
  const look = { loading: "opacity-0", here: "", new: "animate-fade-in" };

  return (
    <img
      {...photo}
      // The browser may have it already. Then it shows at once.
      ref={(image) => {
        if (image?.complete && image.naturalWidth > 0) {
          setState((state) => (state === "loading" ? "here" : state));
        }
      }}
      onLoad={() => setState((state) => (state === "loading" ? "new" : state))}
      onError={() => setState("failed")}
      className={`${className} ${look[state]}`}
    />
  );
}
