export const readText = (value: unknown, maxLength: number) =>
  String(value ?? "")
    .trim()
    .slice(0, maxLength);

export const phoneProblem =
  "Use an Ethiopian mobile number: 09 or 07, then 8 digits.";

// "0911 22 33 44", "+251911223344" and "911223344" all become +251911223344.
export function readPhone(value: unknown) {
  const digits = String(value ?? "").replace(/[\s().-]/g, "");
  const match = /^(?:\+?251|0)?([79]\d{8})$/.exec(digits);
  return match ? `+251${match[1]}` : null;
}

// Who the customer is and where they live. The body can be anything until then.
// Answers the details, or what is wrong in words for the customer.
export function readDetails(sent: any) {
  const details = {
    name: readText(sent?.name, 100),
    subCity: readText(sent?.subCity, 60),
    landmark: readText(sent?.landmark, 200),
  };

  if (!details.name) return { error: "Enter your name." };
  if (!details.subCity || !details.landmark) {
    return { error: "Enter your sub-city and a landmark." };
  }
  return { details };
}
