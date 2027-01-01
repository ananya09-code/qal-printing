import type { Details } from "../../lib/account";
import { useT } from "../../lib/language";
import { noPlace, subCities } from "../../lib/places";
import { SelectField } from "../SelectField";
import { TextField } from "../TextField";
import { PlacePicker } from "./PlacePicker";

type DetailsFieldsProps = {
  details: Details;
  onChange: (changes: Partial<Details>) => void;
};

// The name and address, for signing up and for changing them later
export function DetailsFields({ details, onChange }: DetailsFieldsProps) {
  const t = useT();

  return (
    <>
      <TextField
        label={t("Your name")}
        autoComplete="name"
        maxLength={100}
        required
        value={details.name}
        onChange={(event) => onChange({ name: event.target.value })}
      />
      <SelectField
        label={t("Sub-city")}
        placeholder={t("Pick your sub-city")}
        options={Object.keys(subCities).map((subCity) => [
          subCity,
          t(subCity),
        ])}
        value={details.subCity}
        onChange={(subCity) => onChange({ subCity, ...noPlace })}
      />
      {details.subCity && (
        <PlacePicker
          subCity={details.subCity}
          place={details}
          onChange={onChange}
        />
      )}
    </>
  );
}
