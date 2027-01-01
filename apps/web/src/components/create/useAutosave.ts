import { useEffect, useRef, useState } from "react";
import { deleteDraft, saveDraft } from "../../lib/savedDesigns";
import type { DesignState } from "./designHistory";
import { packDraft } from "./finishDesign";

const waitMs = 400;

// Keeps the design in this browser after every change, so it is still there
// after leaving the page. Call stop when it goes in the cart.
export function useAutosave(state: DesignState, editedId: string | undefined) {
  const [status, setStatus] = useState<"" | "saved" | "failed">("");
  const savedState = useRef(state);
  const isStopped = useRef(false);
  const latestState = useRef(state);

  useEffect(() => {
    latestState.current = state;
    if (state === savedState.current) return;
    const timer = setTimeout(save, waitMs);
    return () => clearTimeout(timer);
  }, [state]);

  // Leaving quickly after a change must not lose it.
  useEffect(() => {
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("pagehide", save);
      save();
    };
  }, []);

  function save() {
    const state = latestState.current;
    if (isStopped.current || state === savedState.current) return;
    savedState.current = state;
    const isEmpty =
      state.prints.front.length === 0 && state.prints.back.length === 0;
    const saving = isEmpty
      ? deleteDraft(editedId)
      : saveDraft(packDraft(state), editedId);
    saving.then(
      () => setStatus(isEmpty ? "" : "saved"),
      () => setStatus("failed"),
    );
  }

  return {
    status,
    stop: () => {
      isStopped.current = true;
      return deleteDraft(editedId);
    },
  };
}
