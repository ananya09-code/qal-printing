import { useEffect, useState } from "react";

// A link to a file that is only in the browser
export function useFileLink(file: Blob | undefined) {
  const [link, setLink] = useState<string>();
  useEffect(() => {
    if (!file) return;
    const newLink = URL.createObjectURL(file);
    setLink(newLink);
    return () => URL.revokeObjectURL(newLink);
  }, [file]);
  return link;
}
