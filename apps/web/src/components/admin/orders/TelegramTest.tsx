import { useMutation } from "@tanstack/react-query";
import { sendTestAlert } from "../../../lib/adminAlerts";
import { buttonStyles } from "../../buttonStyles";

export function TelegramTest() {
  const testMutation = useMutation({ mutationFn: sendTestAlert });

  return (
    <section className="max-w-160 space-y-4">
      <h2 className="text-xl font-extrabold">Telegram alerts</h2>
      <p className="text-muted">
        You get a Telegram message for each new order and payment. Send a test
        to see if it works.
      </p>
      <button
        type="button"
        onClick={() => testMutation.mutate()}
        disabled={testMutation.isPending}
        className={`${buttonStyles.outline} min-h-12 px-5`}
      >
        {testMutation.isPending ? "Sending…" : "Send a test message"}
      </button>
      {testMutation.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {testMutation.error.message}
        </p>
      )}
      {testMutation.isSuccess && (
        <p role="status" className="font-semibold">
          Sent. Look in your Telegram.
        </p>
      )}
    </section>
  );
}
