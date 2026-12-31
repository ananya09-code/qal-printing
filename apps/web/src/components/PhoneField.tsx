import type { ComponentProps } from "react";
import { TextField } from "./TextField";

type PhoneFieldProps = Omit<ComponentProps<typeof TextField>, "type">;

// An Ethiopian mobile number, however the customer writes it. The API checks it
// again and saves every number the same way.
export function PhoneField(props: PhoneFieldProps) {
  return (
    <TextField
      type="tel"
      autoComplete="tel"
      placeholder="09 or 07, then 8 digits"
      pattern="(\+?251|0)?[ \-]*[79]([ \-]*[0-9]){8}"
      title="Use an Ethiopian mobile number: 09 or 07, then 8 digits."
      required
      {...props}
    />
  );
}
