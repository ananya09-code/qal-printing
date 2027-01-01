import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImageUp } from "lucide-react";
import { useT } from "../../lib/language";
import {
  type PaymentPageData,
  paymentFileTypes,
  paymentQuery,
  sendPaymentPicture,
} from "../../lib/payments";
import { buttonStyles } from "../buttonStyles";

type AddPaymentPictureProps = { orderId: string; page: PaymentPageData };

// Many people only have a screenshot. The owner looks at it, so sending one never
// means that the order is paid.
export function AddPaymentPicture({ orderId, page }: AddPaymentPictureProps) {
  const { pictureCount, canAddPicture } = page;
  const t = useT();
  const queryClient = useQueryClient();

  const sendMutation = useMutation({
    mutationFn: (file: File) => sendPaymentPicture(orderId, file),
    onSuccess: (page) => {
      queryClient.setQueryData(paymentQuery(orderId).queryKey, page);
      // The answer is at the top.
      window.scrollTo(0, 0);
    },
  });

  if (!canAddPicture) return null;

  return (
    <div className="space-y-3 border-t border-line pt-6">
      <h3 className="text-lg font-extrabold">
        {t("No number? Send a screenshot")}
      </h3>
      <p>
        {t(
          "Send a screenshot or the receipt of your payment. We look at it ourselves, so your order is not marked as paid right away.",
        )}
      </p>
      <label
          className={`${buttonStyles.outline} min-h-13 w-full cursor-pointer gap-2.5 px-4 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold`}
        >
          <ImageUp size={22} aria-hidden="true" />
          {t(
            sendMutation.isPending
              ? "Sending…"
              : pictureCount > 0
                ? "Add another picture"
                : "Add a screenshot or receipt",
          )}
          <input
            type="file"
            accept={paymentFileTypes.join(",")}
            disabled={sendMutation.isPending}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) sendMutation.mutate(file);
              // Lets the customer pick the same file again.
              event.target.value = "";
            }}
          />
      </label>
      {sendMutation.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {t(sendMutation.error.message)}
        </p>
      )}
      <p className="text-sm text-muted">
          {t(
            "PNG, JPG, WebP or PDF, up to 10 MB. Only the shop's owner can see it.",
          )}
      </p>
    </div>
  );
}
