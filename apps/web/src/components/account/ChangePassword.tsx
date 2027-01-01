import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { changePassword } from "../../lib/account";
import { useT } from "../../lib/language";
import { buttonStyles } from "../buttonStyles";
import { PasswordField } from "../PasswordField";

export function ChangePassword() {
  const [isOpen, setIsOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [password, setPassword] = useState("");
  const t = useT();

  const changeMutation = useMutation({
    mutationFn: () => changePassword({ oldPassword, password }),
    onSuccess: () => {
      setIsOpen(false);
      setOldPassword("");
      setPassword("");
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    changeMutation.mutate();
  }

  return (
    <section className="space-y-4 border-t border-line pt-6">
      <h2 className="text-xl font-extrabold">{t("Password")}</h2>
      {changeMutation.isSuccess && (
        <p role="status" className="font-semibold text-gold">
          {t("Your password is changed.")}
        </p>
      )}
      {isOpen ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordField
            label={t("Your password now")}
            autoComplete="current-password"
            value={oldPassword}
            onChange={(event) => setOldPassword(event.target.value)}
          />
          <PasswordField
            label={t("New password")}
            autoComplete="new-password"
            placeholder={t("At least 8 characters")}
            minLength={8}
            maxLength={100}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {changeMutation.isError && (
            <p role="alert" className="text-[15px] font-semibold text-error">
              {t(changeMutation.error.message)}
            </p>
          )}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={changeMutation.isPending}
              className={`${buttonStyles.gold} min-h-12 px-6`}
            >
              {t(changeMutation.isPending ? "Saving…" : "Save")}
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className={`${buttonStyles.outline} min-h-12 px-6`}
            >
              {t("Cancel")}
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => {
            changeMutation.reset();
            setIsOpen(true);
          }}
          className={`${buttonStyles.outline} min-h-12 px-6`}
        >
          {t("Change password")}
        </button>
      )}
    </section>
  );
}
