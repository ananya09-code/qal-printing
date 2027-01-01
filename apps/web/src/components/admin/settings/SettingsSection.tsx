import type { ReactNode } from "react";

type SettingsSectionProps = {
  title: string;
  // Where customers see it
  hint: string;
  children: ReactNode;
};

export function SettingsSection(props: SettingsSectionProps) {
  const { title, hint, children } = props;

  return (
    <section className="space-y-4 border-t border-line pt-6">
      <div>
        <h2 className="text-xl font-extrabold">{title}</h2>
        <p className="text-[15px] text-muted">{hint}</p>
      </div>
      {children}
    </section>
  );
}
