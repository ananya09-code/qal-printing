import { type RefObject, useEffect, useState } from "react";

export function useIsOnScreen(ref: RefObject<HTMLElement | null>) {
  const [isOnScreen, setIsOnScreen] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setIsOnScreen(entry?.isIntersecting ?? false),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return isOnScreen;
}
