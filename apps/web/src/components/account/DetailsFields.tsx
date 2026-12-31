import type { Details } from "../../lib/account";
import { subCities } from "../order/subCities";
import { SelectField } from "../SelectField";
import { TextField } from "../TextField";

type DetailsFieldsProps = {
  details: Details;
  onChange: (changes: Partial<Details>) => void;
};

// The name and address, for signing up and for changing them later
export function DetailsFields({ details, onChange }: DetailsFieldsProps) {
  return (
    <>
      <TextField
        label="Your name"
        autoComplete="name"
        maxLength={100}
        required
        value={details.name}
        onChange={(event) => onChange({ name: event.target.value })}
      />
      <SelectField
        label="Sub-city"
        placeholder="Pick your sub-city"
        options={subCities.map((subCity) => [subCity, subCity])}
        value={details.subCity}
        onChange={(subCity) => onChange({ subCity })}
      />
      <TextField
        label="Nearest landmark"
        placeholder="A church, school, hotel or café"
        maxLength={200}
        required
        value={details.landmark}
        onChange={(event) => onChange({ landmark: event.target.value })}
      />
    </>
  );
}
