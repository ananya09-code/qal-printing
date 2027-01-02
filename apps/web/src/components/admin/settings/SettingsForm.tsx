import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import {
  adminShopQuery,
  saveShopSettings,
  type ShopSettings,
} from "../../../lib/adminShop";
import { type Shop, shopQuery } from "../../../lib/shop";
import { buttonStyles } from "../../buttonStyles";
import { DoneText } from "../../DoneText";
import { ErrorText } from "../../ErrorText";
import { Spinner } from "../../Spinner";
import { TextAreaField, TextField } from "../../TextField";
import {
  type PhotoChoice,
  PhotoField,
  savePhoto,
  startPhoto,
} from "../PhotoField";
import { useLeaveWarning } from "../useLeaveWarning";
import { SettingsSection } from "./SettingsSection";
import { SizeChartFields } from "./SizeChartFields";
import { fromInputs, type SettingsInputs, toInputs } from "./settingsInputs";
import { useT, useErrorText } from "../../../lib/language";

const stepFields = [
  ["make", "Make it", "Someone making a design, or the blank shirts."],
  ["order", "Order it", "Someone ordering on their phone."],
  ["print", "We print it", "Your press at work."],
  ["wear", "Wear it", "The finished shirt on a person."],
] as const;
type Step = (typeof stepFields)[number][0];
type StepPhotos = Record<Step, PhotoChoice>;

const readPhotos = ({ stepPhotos }: Shop): StepPhotos => ({
  make: startPhoto(stepPhotos.make),
  order: startPhoto(stepPhotos.order),
  print: startPhoto(stepPhotos.print),
  wear: startPhoto(stepPhotos.wear),
});

async function savePhotos(photos: StepPhotos) {
  const saved: ShopSettings["stepPhotos"] = {};
  for (const [step] of stepFields) {
    const id = await savePhoto(photos[step]);
    if (id) saved[step] = id;
  }
  return saved;
}

export function SettingsForm({ shop }: { shop: Shop }) {
  const errorText = useErrorText();
  const t = useT();
  const [inputs, setInputs] = useState(() => toInputs(shop));
  const [photos, setPhotos] = useState(() => readPhotos(shop));
  const [hasChanged, setHasChanged] = useState(false);
  const { leaveDialog } = useLeaveWarning(hasChanged);
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: async () => {
      await saveShopSettings(fromInputs(inputs, await savePhotos(photos)));
      await queryClient.invalidateQueries(shopQuery);
      return queryClient.fetchQuery({ ...adminShopQuery, staleTime: 0 });
    },
    // Shows what was saved, such as a phone number with spaces.
    onSuccess: (saved) => {
      setInputs(toInputs(saved));
      setPhotos(readPhotos(saved));
      setHasChanged(false);
    },
  });

  function change(changes: Partial<SettingsInputs>) {
    setInputs({ ...inputs, ...changes });
    setHasChanged(true);
    save.reset();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-160 space-y-8">
      <SettingsSection
        title={t("How customers reach you")}
        hint={t(
          "At the bottom of every page, in Help, and when something goes wrong.",
        )}
      >
        <TextField
          label={t("Phone number")}
          type="tel"
          placeholder={t("09 or 07, then 8 digits")}
          value={inputs.phone}
          onChange={(event) => change({ phone: event.target.value })}
        />
        <TextField
          label={t("Opening hours")}
          placeholder={t("Monday to Saturday, 9:00 to 18:00")}
          maxLength={100}
          value={inputs.openingHours}
          onChange={(event) => change({ openingHours: event.target.value })}
        />
        <TextField
          label={t("The same in Amharic (optional)")}
          lang="am"
          maxLength={100}
          value={inputs.openingHoursAm}
          onChange={(event) => change({ openingHoursAm: event.target.value })}
        />
        <TextField
          label={t("Telegram link")}
          placeholder="t.me/yourshop"
          value={inputs.telegramUrl}
          onChange={(event) => change({ telegramUrl: event.target.value })}
        />
        <TextField
          label={t("Instagram link")}
          placeholder="instagram.com/yourshop"
          value={inputs.instagramUrl}
          onChange={(event) => change({ instagramUrl: event.target.value })}
        />
        <TextField
          label={t("TikTok link")}
          placeholder="tiktok.com/@yourshop"
          value={inputs.tiktokUrl}
          onChange={(event) => change({ tiktokUrl: event.target.value })}
        />
      </SettingsSection>

      <SettingsSection
        title={t("How long an order takes")}
        hint={t("On every shirt, in the cart, after paying and in Help.")}
      >
        <TextField
          label={t("Days from the order to the customer's door")}
          inputMode="numeric"
          maxLength={2}
          value={inputs.readyDays}
          onChange={(event) =>
            change({ readyDays: event.target.value.replace(/\D/g, "") })
          }
        />
      </SettingsSection>

      <SettingsSection
        title={t("Size guide")}
        hint={t(
          'Opens with "Which size?" next to the sizes. Lay each shirt flat. Measure around the chest, and from the neck down.',
        )}
      >
        <SizeChartFields
          sizes={inputs.sizes}
          onChange={(sizes) => change({ sizes })}
        />
        <TextField
          label={t("The person in your photos")}
          placeholder={t("The person in the photo is 1.75 m and wears L.")}
          maxLength={200}
          value={inputs.modelNote}
          onChange={(event) => change({ modelNote: event.target.value })}
        />
        <TextField
          label={t("The same in Amharic (optional)")}
          lang="am"
          maxLength={200}
          value={inputs.modelNoteAm}
          onChange={(event) => change({ modelNoteAm: event.target.value })}
        />
      </SettingsSection>

      <SettingsSection
        title={t("Your rules")}
        hint={t("The answers in Help. Write only what you really do.")}
      >
        <TextAreaField
          label={t("The size is wrong. Can I exchange it?")}
          maxLength={600}
          value={inputs.exchangeRule}
          onChange={(event) => change({ exchangeRule: event.target.value })}
        />
        <TextAreaField
          label={t("The same in Amharic (optional)")}
          lang="am"
          maxLength={600}
          value={inputs.exchangeRuleAm}
          onChange={(event) => change({ exchangeRuleAm: event.target.value })}
        />
        <TextAreaField
          label={t("What if the print is bad?")}
          maxLength={600}
          value={inputs.badPrintRule}
          onChange={(event) => change({ badPrintRule: event.target.value })}
        />
        <TextAreaField
          label={t("The same in Amharic (optional)")}
          lang="am"
          maxLength={600}
          value={inputs.badPrintRuleAm}
          onChange={(event) => change({ badPrintRuleAm: event.target.value })}
        />
        <TextAreaField
          label={t("Can I get my money back?")}
          maxLength={600}
          value={inputs.refundRule}
          onChange={(event) => change({ refundRule: event.target.value })}
        />
        <TextAreaField
          label={t("The same in Amharic (optional)")}
          lang="am"
          maxLength={600}
          value={inputs.refundRuleAm}
          onChange={(event) => change({ refundRuleAm: event.target.value })}
        />
      </SettingsSection>

      <SettingsSection
        title={t("Photos for How it works")}
        hint={t("On the About page. Without a photo, it shows a drawing.")}
      >
        {stepFields.map(([step, label, hint]) => (
          <PhotoField
            key={step}
            label={t(label)}
            hint={t(hint)}
            photo={photos[step]}
            onChange={(photo) => {
              setPhotos({ ...photos, [step]: photo });
              setHasChanged(true);
              save.reset();
            }}
          />
        ))}
      </SettingsSection>

      <div className="sticky bottom-0 z-10 -mx-5 space-y-2 border-t border-field bg-ink px-5 py-3 md:mx-0 md:px-0">
        {save.isError && <ErrorText>{errorText(save.error)}</ErrorText>}
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={!hasChanged || save.isPending}
            className={`${hasChanged ? buttonStyles.gold : buttonStyles.outline} min-h-12.5 px-6 disabled:opacity-45`}
          >
            {save.isPending && <Spinner />}
            {save.isPending ? t("Saving…") : t("Save settings")}
          </button>
          <p role="status" className="font-semibold">
            {hasChanged && !save.isPending && t("Not saved yet.")}
            {!hasChanged && save.isSuccess && (
              <DoneText>{t("Saved.")}</DoneText>
            )}
          </p>
        </div>
      </div>
      {leaveDialog}
    </form>
  );
}
