import { useBlocker } from "@tanstack/react-router";
import { useRef } from "react";
import { useAsk } from "../useAsk";

// Asks before the owner leaves a form that is not saved. Put leaveDialog on the
// page, and call allowLeave after saving.
export function useLeaveWarning(hasChanged: boolean) {
  const canLeave = useRef(false);
  const { ask, askDialog } = useAsk();

  useBlocker({
    // Answers true to stay.
    shouldBlockFn: async ({ current, next }) => {
      if (!hasChanged || canLeave.current) return false;
      if (current.pathname === next.pathname) return false;
      const isSure = await ask({
        title: "Leave without saving?",
        text: "What you changed on this page will be gone.",
        yes: "Leave",
        no: "Stay here",
        isDanger: true,
      });
      return !isSure;
    },
    // The browser asks when the tab closes.
    enableBeforeUnload: () => hasChanged && !canLeave.current,
  });

  return {
    leaveDialog: askDialog,
    allowLeave: () => {
      canLeave.current = true;
    },
  };
}
