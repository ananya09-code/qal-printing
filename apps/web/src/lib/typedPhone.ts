// The number the customer typed on one form, so the next one starts with it.
// Only in memory, and never in the address of the page.
let typedPhone = "";

export const rememberTypedPhone = (phone: string) => {
  typedPhone = phone;
};

export const getTypedPhone = () => typedPhone;
