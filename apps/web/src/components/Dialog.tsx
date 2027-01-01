import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { useT } from "../lib/language";

type DialogProps = {
  title: string;
  children: ReactNode;
  // Wide is for pictures.
  isWide?: boolean;
  onClose: () => void;
};

// A box over the page. Esc, the X and a tap outside close it. Only put it on the
// page while it is open.
export function Dialog({ title, children, isWide, onClose }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const t = useT();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`m-auto max-h-[92svh] w-[calc(100%-2rem)] overflow-y-auto rounded-md bg-charcoal text-paper backdrop:bg-black/75 ${isWide ? "max-w-200" : "max-w-110"}`}
    >
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-extrabold text-balance">{title}</h2>
          <button
            type="button"
            aria-label={t("Close")}
            onClick={onClose}
            className="-mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center"
          >
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
