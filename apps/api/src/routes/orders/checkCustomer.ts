const readText = (value: unknown, maxLength: number) =>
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

// Checks the form that every order has. The body can be anything until then.
// Answers the customer, or what is wrong in words for them.
export function checkCustomer(sent: any) {
  const phone = readPhone(sent?.phone);
  const customer = {
    customerName: readText(sent?.customerName, 100),
    subCity: readText(sent?.subCity, 60),
    landmark: readText(sent?.landmark, 200),
    note: readText(sent?.note, 1000) || null,
  };

  if (!customer.customerName) return { error: "Enter your name." };
  if (!phone) return { error: phoneProblem };
  if (!customer.subCity || !customer.landmark) {
    return { error: "Enter your sub-city and a landmark." };
  }
  return { customer: { ...customer, phone } };
}
