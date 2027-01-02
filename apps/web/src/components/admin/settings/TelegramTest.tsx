import { useMutation } from "@tanstack/react-query";
import { sendTestAlert } from "../../../lib/adminAlerts";
import { buttonStyles } from "../../buttonStyles";
import { DoneText } from "../../DoneText";
import { ErrorText } from "../../ErrorText";
import { Spinner } from "../../Spinner";
import { useT, useErrorText } from "../../../lib/language";

export function TelegramTest() {
  const errorText = useErrorText();
  const t = useT();
  const testMutation = useMutation({ mutationFn: sendTestAlert });

  return (
    <section className="max-w-160 space-y-4">
      <h2 className="text-xl font-extrabold">{t("Telegram alerts")}</h2>
      <p className="text-muted">
        {t(
          "You get a Telegram message for each new order and payment. Send a test to see if it works.",
        )}
      </p>
      <button
        type="button"
        onClick={() => testMutation.mutate()}
        disabled={testMutation.isPending}
        className={`${buttonStyles.outline} min-h-12 px-5`}
      >
        {testMutation.isPending && <Spinner />}
        {testMutation.isPending ? t("Sending…") : t("Send a test message")}
      </button>
      {testMutation.isError && (
        <ErrorText>{errorText(testMutation.error)}</ErrorText>
      )}
      {testMutation.isSuccess && (
        <p role="status">
          <DoneText>{t("Sent. Look in your Telegram.")}</DoneText>
        </p>
      )}
    </section>
  );
}
